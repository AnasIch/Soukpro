package ma.soukpro.api.service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import ma.soukpro.api.entity.Cart;
import ma.soukpro.api.entity.CartItem;
import ma.soukpro.api.entity.DeliveryInfo;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.entity.OrderItem;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.StatusHistoryEntry;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.NotificationType;
import ma.soukpro.api.enums.OrderStatus;
import ma.soukpro.api.enums.PaymentMethod;
import ma.soukpro.api.enums.StockLevel;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.CartRepository;
import ma.soukpro.api.repository.OrderRepository;
import ma.soukpro.api.repository.ProductRepository;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import ma.soukpro.api.security.CurrentUserService;
import ma.soukpro.api.util.PriceUtils;
import ma.soukpro.api.util.TextUtils;
import ma.soukpro.api.util.ValidationUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Cart (preview + persistent DB cart), transactional multi-supplier checkout,
 * merchant orders, supplier order lifecycle, and admin read-only orders.
 */
@Service
public class OrderService {

    public record CartLineRequest(String productId, int quantity) {}

    private static final NumberFormat MAD_FORMAT = NumberFormat.getNumberInstance(Locale.FRANCE);

    static {
        MAD_FORMAT.setMinimumFractionDigits(2);
        MAD_FORMAT.setMaximumFractionDigits(2);
    }

    private final CurrentUserService currentUserService;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final NotificationService notificationService;
    private final MessageService messageService;
    private final DtoMapper mapper;

    public OrderService(CurrentUserService currentUserService, OrderRepository orderRepository,
                        ProductRepository productRepository, SupplierRepository supplierRepository,
                        UserRepository userRepository, CartRepository cartRepository,
                        NotificationService notificationService, MessageService messageService,
                        DtoMapper mapper) {
        this.currentUserService = currentUserService;
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.supplierRepository = supplierRepository;
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.notificationService = notificationService;
        this.messageService = messageService;
        this.mapper = mapper;
    }

    // ── Cart preview & persistent cart (CDC §7.10) ───────────────────────

    @Transactional(readOnly = true)
    public Map<String, Object> previewCart(List<CartLineRequest> items) {
        return readCart(items == null ? List.of() : items);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getMyCart() {
        User merchant = currentUserService.requireMerchant();
        Cart cart = cartRepository.findByClientId(merchant.getId()).orElse(null);
        List<CartLineRequest> lines = cart == null ? List.of()
                : cart.getItems().stream().map(i -> new CartLineRequest(i.getProductId(), i.getQuantity())).toList();
        return readCart(lines);
    }

    @Transactional
    public Map<String, Object> addCartItem(String productId, int quantity) {
        User merchant = currentUserService.requireMerchant();
        Cart cart = getOrCreateCart(merchant.getId());
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        Supplier supplier = supplierRepository.findById(product.getSupplierId()).orElse(null);
        Map<String, Object> issue = cartLineIssue(product, supplier, quantity);
        if (issue != null) {
            throw ApiException.validation(String.valueOf(issue.get("message")));
        }
        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProductId().equals(productId))
                .findFirst().orElse(null);
        if (existing != null) {
            existing.setQuantity(quantity);
        } else {
            cart.getItems().add(new CartItem(cart, productId, quantity));
        }
        cart.setUpdatedAt(Instant.now());
        cartRepository.save(cart);
        return getMyCart();
    }

    @Transactional
    public Map<String, Object> updateCartItem(String productId, int quantity) {
        return addCartItem(productId, quantity);
    }

    @Transactional
    public Map<String, Object> removeCartItem(String productId) {
        User merchant = currentUserService.requireMerchant();
        Cart cart = cartRepository.findByClientId(merchant.getId()).orElse(null);
        if (cart != null) {
            cart.getItems().removeIf(i -> i.getProductId().equals(productId));
            cart.setUpdatedAt(Instant.now());
            cartRepository.save(cart);
        }
        return getMyCart();
    }

    @Transactional
    public void clearMyCart() {
        User merchant = currentUserService.requireMerchant();
        cartRepository.findByClientId(merchant.getId()).ifPresent(cart -> {
            cart.getItems().clear();
            cart.setUpdatedAt(Instant.now());
            cartRepository.save(cart);
        });
    }

    // ── Transactional multi-supplier checkout (RG09, RG12, RG13) ─────────

    @Transactional
    public Map<String, Object> placeOrder(List<CartLineRequest> items, String address, String city, String phone,
                                          String paymentRaw, String noteRaw, boolean saveDelivery) {
        User merchant = currentUserService.requireMerchant("Connectez-vous avec un compte commerçant pour commander.");

        // Allow /api/orders/checkout to read from persistent cart if items omitted.
        List<CartLineRequest> effectiveItems = items;
        if (effectiveItems == null || effectiveItems.isEmpty()) {
            Cart cartEntity = cartRepository.findByClientId(merchant.getId()).orElse(null);
            if (cartEntity != null) {
                effectiveItems = cartEntity.getItems().stream()
                        .map(i -> new CartLineRequest(i.getProductId(), i.getQuantity()))
                        .toList();
            }
        }
        if (effectiveItems == null || effectiveItems.isEmpty()) {
            throw ApiException.validation("Votre panier est vide.");
        }

        Map<String, Object> cart = readCart(effectiveItems);
        int issueCount = ((Number) cart.get("issueCount")).intValue();
        if (issueCount > 0) {
            throw ApiException.conflict("cart_changed",
                    "Certains produits de votre panier ont changé. Vérifiez votre panier avant de commander.");
        }

        DeliveryInfo delivery = ValidationHelper.cleanDelivery(address, city, phone);
        PaymentMethod payment = ValidationHelper.parsePaymentMethod(paymentRaw);
        String note = ValidationHelper.cleanOrderNote(noteRaw);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> groups = (List<Map<String, Object>>) cart.get("groups");
        Instant now = Instant.now();
        int nextSeq = findMaxOrderSequence() + 1;
        YearMonth ym = YearMonth.now(ZoneOffset.UTC);
        String yymm = String.format("%02d%02d", ym.getYear() % 100, ym.getMonthValue());

        List<Map<String, Object>> placed = new ArrayList<>();
        BigDecimal grandTotal = BigDecimal.ZERO;

        for (Map<String, Object> group : groups) {
            @SuppressWarnings("unchecked")
            Map<String, Object> supplierMap = (Map<String, Object>) group.get("supplier");
            String supplierId = String.valueOf(supplierMap.get("id"));
            String supplierName = String.valueOf(supplierMap.get("name"));
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> groupLines = (List<Map<String, Object>>) group.get("lines");

            String orderId = String.format("CMD-%s-%04d", yymm, nextSeq++);
            Order order = new Order(orderId, merchant.getId(), supplierId, delivery.getCity(), delivery,
                    payment, note, BigDecimal.ZERO, OrderStatus.PENDING, now);
            order.addHistory(new StatusHistoryEntry("PENDING", now, null, null));

            BigDecimal orderSum = BigDecimal.ZERO;
            for (Map<String, Object> line : groupLines) {
                String productId = String.valueOf(line.get("productId"));
                int qty = ((Number) line.get("quantity")).intValue();

                // Recalculate price strictly server-side from database (never trust frontend price!)
                Product product = productRepository.findById(productId)
                        .orElseThrow(() -> ApiException.conflict("cart_changed", "Un produit n’est plus disponible."));
                BigDecimal unitPrice = PriceUtils.unitPriceFor(product, qty);
                BigDecimal lineTotal = PriceUtils.round2(unitPrice.multiply(BigDecimal.valueOf(qty)));
                order.addLine(new OrderItem(order, productId, product.getName(), product.getUnit(), qty, unitPrice, lineTotal));
                orderSum = orderSum.add(lineTotal);

                // Decrement numeric stockQuantity if tracked by the supplier (RG08, RG13)
                if (product.getStockQuantity() != null) {
                    int remaining = product.getStockQuantity() - qty;
                    if (remaining < 0) {
                        throw ApiException.conflict("insufficient_stock",
                                "Stock insuffisant pour « " + product.getName() + " ».");
                    }
                    product.setStockQuantity(remaining);
                    if (remaining == 0) product.setStock(StockLevel.OUT);
                    else if (remaining < product.getMinQuantity() * 2) product.setStock(StockLevel.LOW);
                    productRepository.save(product);
                }
            }
            BigDecimal finalOrderSum = PriceUtils.round2(orderSum);
            order.setTotal(finalOrderSum);
            orderRepository.save(order);
            grandTotal = grandTotal.add(finalOrderSum);

            userRepository.findBySupplierId(supplierId).ifPresent(supplierAccount -> {
                String buyer = merchant.getBusinessName() != null ? merchant.getBusinessName() : merchant.getName();
                int count = groupLines.size();
                notificationService.add(
                        supplierAccount.getId(),
                        NotificationType.NEW_ORDER,
                        "Nouvelle commande",
                        buyer + " (" + delivery.getCity() + ") a commandé " + count + " produit"
                                + (count > 1 ? "s" : "") + " pour " + MAD_FORMAT.format(finalOrderSum) + " MAD.",
                        null, null, orderId, null);
            });

            Map<String, Object> summary = new LinkedHashMap<>();
            summary.put("id", orderId);
            summary.put("supplierId", supplierId);
            summary.put("supplierName", supplierName);
            summary.put("total", PriceUtils.round2Double(finalOrderSum));
            summary.put("lineCount", groupLines.size());
            placed.add(summary);
        }

        if (saveDelivery) {
            merchant.setDelivery(delivery);
            userRepository.save(merchant);
        }

        // Clear persistent cart if it was used
        cartRepository.findByClientId(merchant.getId()).ifPresent(c -> {
            c.getItems().clear();
            c.setUpdatedAt(now);
            cartRepository.save(c);
        });

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("orders", placed);
        result.put("total", PriceUtils.round2Double(grandTotal));
        return result;
    }

    // ── Merchant orders ──────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listMerchantOrders() {
        User merchant = currentUserService.requireMerchant();
        return orderRepository.findByMerchantIdOrderByCreatedAtDesc(merchant.getId()).stream()
                .map(this::toMerchantOrder)
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getMerchantOrder(String id) {
        User merchant = currentUserService.requireMerchant();
        Order order = orderRepository.findByIdAndMerchantId(id, merchant.getId())
                .orElseThrow(() -> ApiException.notFound("Commande introuvable."));
        return toMerchantOrder(order);
    }

    @Transactional
    public Map<String, Object> cancelMerchantOrder(String id, String reasonRaw) {
        User merchant = currentUserService.requireMerchant();
        Order order = orderRepository.findByIdAndMerchantId(id, merchant.getId())
                .orElseThrow(() -> ApiException.notFound("Commande introuvable."));
        if (!BusinessRules.canMerchantCancel(order.getStatus())) {
            throw ApiException.conflict("invalid_transition",
                    "Le fournisseur a déjà répondu à cette commande : écrivez-lui pour l’annuler.");
        }
        String cleanReason = reasonRaw == null ? "" : reasonRaw.trim();
        if (cleanReason.length() > ValidationUtils.ORDER_NOTE_MAX) {
            throw ApiException.validation("Le motif ne doit pas dépasser " + ValidationUtils.ORDER_NOTE_MAX + " caractères.");
        }

        order.setStatus(OrderStatus.CANCELLED);
        order.setCancelledBy("merchant");
        order.addHistory(new StatusHistoryEntry("CANCELLED", Instant.now(),
                cleanReason.isEmpty() ? null : cleanReason, "merchant"));
        orderRepository.save(order);
        restoreNumericStock(order);

        String buyer = merchant.getBusinessName() != null ? merchant.getBusinessName() : merchant.getName();
        userRepository.findBySupplierId(order.getSupplierId()).ifPresent(supplierAccount ->
                notificationService.add(
                        supplierAccount.getId(),
                        NotificationType.ORDER_STATUS,
                        "Commande annulée par le commerçant",
                        buyer + " a annulé la commande " + id + "." + (cleanReason.isEmpty() ? "" : " Motif : " + cleanReason),
                        null, null, id, null));
        messageService.addSystemMessageForOrder(order,
                "Annulée par " + buyer + "." + (cleanReason.isEmpty() ? "" : " Motif : " + cleanReason));

        return toMerchantOrder(order);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getReorderItems(String id) {
        User merchant = currentUserService.requireMerchant();
        Order order = orderRepository.findByIdAndMerchantId(id, merchant.getId())
                .orElseThrow(() -> ApiException.notFound("Commande introuvable."));
        List<Map<String, Object>> items = new ArrayList<>();
        List<Map<String, Object>> skipped = new ArrayList<>();
        for (OrderItem line : order.getLines()) {
            Product product = productRepository.findById(line.getProductId()).orElse(null);
            Supplier supplier = product == null ? null : supplierRepository.findById(product.getSupplierId()).orElse(null);
            int quantity = product != null ? Math.max(line.getQuantity(), product.getMinQuantity()) : line.getQuantity();
            Map<String, Object> issue = cartLineIssue(product, supplier, quantity);
            if (issue != null) {
                skipped.add(Map.of("name", line.getProductName(), "reason", issue.get("message")));
            } else {
                items.add(Map.of("productId", line.getProductId(), "quantity", quantity));
            }
        }
        return Map.of("items", items, "skipped", skipped);
    }

    @Transactional(readOnly = true)
    public long countMerchantOpenOrders() {
        User merchant = currentUserService.requireMerchant();
        return orderRepository.countByMerchantIdAndStatusIn(merchant.getId(), BusinessRules.OPEN_STATUSES);
    }

    // ── Supplier orders ──────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listSupplierOrders() {
        var ctx = currentUserService.requireSupplier();
        return orderRepository.findBySupplierIdOrderByCreatedAtDesc(ctx.supplier().getId()).stream()
                .map(this::toSupplierOrder)
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getSupplierOrder(String id) {
        var ctx = currentUserService.requireSupplier();
        Order order = orderRepository.findByIdAndSupplierId(id, ctx.supplier().getId())
                .orElseThrow(() -> ApiException.notFound("Commande introuvable."));
        return toSupplierOrder(order);
    }

    @Transactional
    public Map<String, Object> updateSupplierOrderStatus(String id, String action, String reasonRaw) {
        var ctx = currentUserService.requireSupplier();
        Order order = orderRepository.findByIdAndSupplierId(id, ctx.supplier().getId())
                .orElseThrow(() -> ApiException.notFound("Commande introuvable."));
        OrderStatus nextStatus = BusinessRules.nextOrderStatus(order.getStatus(), action, reasonRaw);
        String cleanReason = BusinessRules.orderActionNeedsReason(action) ? reasonRaw.trim() : null;

        order.setStatus(nextStatus);
        order.addHistory(new StatusHistoryEntry(nextStatus.name(), Instant.now(), cleanReason, null));
        orderRepository.save(order);

        if (nextStatus == OrderStatus.REFUSED || nextStatus == OrderStatus.CANCELLED) {
            restoreNumericStock(order);
        }

        Supplier supplier = ctx.supplier();
        String statusLabel = switch (nextStatus) {
            case ACCEPTED -> "Acceptée";
            case REFUSED -> "Refusée";
            case PREPARING -> "En préparation";
            case SHIPPED -> "Expédiée";
            case DELIVERED -> "Livrée";
            case CANCELLED -> "Annulée";
            default -> "En attente";
        };

        String merchantMessage = switch (action) {
            case "accept" -> supplier.getName() + " a accepté votre commande " + order.getId() + ".";
            case "refuse" -> supplier.getName() + " a refusé votre commande " + order.getId() + ". Motif : " + cleanReason;
            case "prepare" -> supplier.getName() + " prépare votre commande " + order.getId() + ".";
            case "ship" -> "Votre commande " + order.getId() + " a été expédiée par " + supplier.getName() + ".";
            case "deliver" -> "Votre commande " + order.getId() + " de " + supplier.getName() + " est livrée.";
            default -> supplier.getName() + " a annulé votre commande " + order.getId() + ". Motif : " + cleanReason;
        };

        if (userRepository.existsById(order.getMerchantId())) {
            notificationService.add(order.getMerchantId(), NotificationType.ORDER_STATUS,
                    "Commande " + statusLabel.toLowerCase(), merchantMessage, null, null, order.getId(), null);
        }
        if (cleanReason != null) {
            messageService.addSystemMessageForOrder(order,
                    statusLabel + " par " + supplier.getName() + ". Motif : " + cleanReason);
        }
        return toSupplierOrder(order);
    }

    @Transactional(readOnly = true)
    public long countSupplierPendingOrders() {
        var ctx = currentUserService.requireSupplier();
        return orderRepository.countBySupplierIdAndStatus(ctx.supplier().getId(), OrderStatus.PENDING);
    }

    // ── Admin orders (read-only) ─────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listAdminOrders() {
        currentUserService.requireAdmin();
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toAdminOrder)
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAdminOrder(String id) {
        currentUserService.requireAdmin();
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Commande introuvable."));
        return toAdminOrder(order);
    }

    // ── Internal helpers ─────────────────────────────────────────────────

    private Cart getOrCreateCart(String clientId) {
        return cartRepository.findByClientId(clientId)
                .orElseGet(() -> cartRepository.save(new Cart(clientId, Instant.now())));
    }

    private void restoreNumericStock(Order order) {
        for (OrderItem line : order.getLines()) {
            productRepository.findById(line.getProductId()).ifPresent(product -> {
                if (product.getStockQuantity() != null) {
                    int updated = product.getStockQuantity() + line.getQuantity();
                    product.setStockQuantity(updated);
                    if (product.getStock() == StockLevel.OUT && updated > 0) {
                        product.setStock(StockLevel.IN_STOCK);
                    }
                    productRepository.save(product);
                }
            });
        }
    }

    private int findMaxOrderSequence() {
        return orderRepository.findAll().stream()
                .map(Order::getId)
                .mapToInt(id -> {
                    String[] parts = id.split("-");
                    if (parts.length < 3) return 0;
                    try {
                        return Integer.parseInt(parts[2]);
                    } catch (NumberFormatException ex) {
                        return 0;
                    }
                })
                .max()
                .orElse(0);
    }

    private Map<String, Object> readCart(List<CartLineRequest> items) {
        Map<String, Map<String, Object>> groups = new LinkedHashMap<>();
        List<Map<String, Object>> missing = new ArrayList<>();

        for (CartLineRequest req : items) {
            Product product = productRepository.findById(req.productId()).orElse(null);
            if (product == null) {
                missing.add(Map.of(
                        "productId", req.productId(),
                        "quantity", req.quantity(),
                        "issue", cartLineIssue(null, null, req.quantity())));
                continue;
            }
            Supplier supplier = supplierRepository.findById(product.getSupplierId()).orElse(null);
            Map<String, Object> issue = cartLineIssue(product, supplier, req.quantity());
            BigDecimal unitPrice = PriceUtils.unitPriceFor(product, Math.max(req.quantity(), 1));
            BigDecimal lineTotal = PriceUtils.round2(unitPrice.multiply(BigDecimal.valueOf(Math.max(req.quantity(), 0))));

            Map<String, Object> group = groups.computeIfAbsent(product.getSupplierId(), sid -> {
                Map<String, Object> g = new LinkedHashMap<>();
                g.put("supplier", Map.of(
                        "id", sid,
                        "name", supplier != null ? supplier.getName() : "Fournisseur",
                        "city", supplier != null && supplier.getCity() != null ? supplier.getCity() : "",
                        "responseTime", supplier != null && supplier.getResponseTime() != null ? supplier.getResponseTime() : ""));
                g.put("lines", new ArrayList<Map<String, Object>>());
                return g;
            });

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> lines = (List<Map<String, Object>>) group.get("lines");
            Map<String, Object> lineMap = new LinkedHashMap<>();
            lineMap.put("productId", req.productId());
            lineMap.put("name", product.getName());
            lineMap.put("brand", product.getBrand() == null ? "" : product.getBrand());
            lineMap.put("unit", product.getUnit());
            lineMap.put("unitPlural", product.getUnitPlural() != null ? product.getUnitPlural() : TextUtils.pluralUnit(product.getUnit()));
            lineMap.put("photo", product.getPhoto() == null ? "" : product.getPhoto());
            lineMap.put("alt", product.getAlt() == null ? product.getName() : product.getAlt());
            lineMap.put("stock", product.getStock().getValue());
            lineMap.put("minQuantity", product.getMinQuantity());
            lineMap.put("priceTiers", mapper.toPriceTiers(product));
            lineMap.put("basePrice", PriceUtils.round2Double(product.getPrice()));
            lineMap.put("quantity", req.quantity());
            lineMap.put("unitPrice", PriceUtils.round2Double(unitPrice));
            lineMap.put("lineTotal", PriceUtils.round2Double(lineTotal));
            lineMap.put("issue", issue);
            lines.add(lineMap);
        }

        List<Map<String, Object>> supplierGroups = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        int orderCount = 0;
        int issueCount = missing.size();

        for (Map<String, Object> group : groups.values()) {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> lines = (List<Map<String, Object>>) group.get("lines");
            List<Map<String, Object>> orderable = lines.stream().filter(l -> l.get("issue") == null).toList();
            BigDecimal groupTotal = orderable.stream()
                    .map(l -> BigDecimal.valueOf(((Number) l.get("lineTotal")).doubleValue()))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            groupTotal = PriceUtils.round2(groupTotal);

            group.put("total", PriceUtils.round2Double(groupTotal));
            group.put("orderable", !orderable.isEmpty());
            group.put("hasIssues", orderable.size() < lines.size());
            supplierGroups.add(group);

            total = total.add(groupTotal);
            if (!orderable.isEmpty()) orderCount++;
            issueCount += (lines.size() - orderable.size());
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("groups", supplierGroups);
        result.put("missing", missing);
        result.put("total", PriceUtils.round2Double(total));
        result.put("orderCount", orderCount);
        result.put("issueCount", issueCount);
        return result;
    }

    private Map<String, Object> cartLineIssue(Product product, Supplier supplier, int quantity) {
        if (product == null || !BusinessRules.isProductPublic(product, supplier)) {
            return Map.of("code", "unavailable", "message", "Ce produit n’est plus proposé à la vente.");
        }
        if (product.getStock() == StockLevel.OUT || (product.getStockQuantity() != null && product.getStockQuantity() <= 0)) {
            return Map.of("code", "out_of_stock", "message", "En rupture de stock chez le fournisseur.");
        }
        if (quantity < product.getMinQuantity()) {
            String unit = quantity > 1
                    ? (product.getUnitPlural() != null ? product.getUnitPlural() : TextUtils.pluralUnit(product.getUnit()))
                    : product.getUnit();
            return Map.of("code", "below_minimum",
                    "message", "Minimum de commande : " + product.getMinQuantity() + " " + unit + ".");
        }
        if (product.getStockQuantity() != null && quantity > product.getStockQuantity()) {
            return Map.of("code", "insufficient_stock",
                    "message", "Stock insuffisant : " + product.getStockQuantity() + " disponible(s).");
        }
        if (quantity > ValidationUtils.CART_MAX_QUANTITY) {
            return Map.of("code", "too_many", "message", "Quantité trop élevée : contactez le fournisseur.");
        }
        return null;
    }

    private Map<String, Object> toMerchantOrder(Order order) {
        Supplier supplier = supplierRepository.findById(order.getSupplierId()).orElse(null);
        Map<String, Object> supplierView = new LinkedHashMap<>();
        if (supplier != null) {
            supplierView.put("id", supplier.getId());
            supplierView.put("name", supplier.getName());
            supplierView.put("city", supplier.getCity() == null ? "" : supplier.getCity());
            supplierView.put("phone", supplier.getPhone() == null ? "" : supplier.getPhone());
            supplierView.put("responseTime", supplier.getResponseTime() == null ? "" : supplier.getResponseTime());
            supplierView.put("public", supplier.getStatus() == SupplierStatus.APPROVED);
        } else {
            supplierView.put("id", null);
            supplierView.put("deleted", true);
            supplierView.put("name", order.getDeletedSupplierName() != null ? order.getDeletedSupplierName() : "Fournisseur supprimé");
            supplierView.put("city", order.getDeletedSupplierCity() != null ? order.getDeletedSupplierCity() : "");
            supplierView.put("phone", "");
            supplierView.put("public", false);
        }
        Map<String, Object> map = mapper.toOrderBase(order);
        map.put("supplier", supplierView);
        map.put("canCancel", BusinessRules.canMerchantCancel(order.getStatus()));
        return map;
    }

    private Map<String, Object> toSupplierOrder(Order order) {
        User merchant = userRepository.findById(order.getMerchantId()).orElse(null);
        Map<String, Object> merchantView = new LinkedHashMap<>();
        if (merchant != null) {
            merchantView.put("id", merchant.getId());
            merchantView.put("name", merchant.getName());
            merchantView.put("businessName", merchant.getBusinessName() == null ? "" : merchant.getBusinessName());
            merchantView.put("phone", merchant.getPhone() == null ? "" : merchant.getPhone());
            merchantView.put("email", merchant.getEmail());
            merchantView.put("city", order.getCity());
        } else {
            merchantView.put("id", null);
            merchantView.put("deleted", true);
            merchantView.put("name", order.getDeletedMerchantName() != null ? order.getDeletedMerchantName() : "Compte supprimé");
            merchantView.put("businessName", order.getDeletedMerchantBusinessName() != null ? order.getDeletedMerchantBusinessName() : "Compte supprimé");
            merchantView.put("phone", "");
            merchantView.put("email", "");
            merchantView.put("city", order.getCity());
        }
        Map<String, Object> map = mapper.toOrderBase(order);
        map.put("merchant", merchantView);
        map.put("actions", BusinessRules.orderActionsFor(order.getStatus()));
        return map;
    }

    private Map<String, Object> toAdminOrder(Order order) {
        User merchant = userRepository.findById(order.getMerchantId()).orElse(null);
        Supplier supplier = supplierRepository.findById(order.getSupplierId()).orElse(null);
        Map<String, Object> merchantView = new LinkedHashMap<>();
        if (merchant != null) {
            merchantView.put("id", merchant.getId());
            merchantView.put("name", merchant.getName());
            merchantView.put("businessName", merchant.getBusinessName() == null ? "" : merchant.getBusinessName());
            merchantView.put("city", order.getCity());
        } else {
            merchantView.put("id", null);
            merchantView.put("deleted", true);
            merchantView.put("name", order.getDeletedMerchantName() != null ? order.getDeletedMerchantName() : "Compte supprimé");
            merchantView.put("businessName", order.getDeletedMerchantBusinessName() != null ? order.getDeletedMerchantBusinessName() : "Compte supprimé");
            merchantView.put("city", order.getCity());
        }
        Map<String, Object> supplierView = new LinkedHashMap<>();
        if (supplier != null) {
            supplierView.put("id", supplier.getId());
            supplierView.put("name", supplier.getName());
            supplierView.put("city", supplier.getCity() == null ? "" : supplier.getCity());
        } else {
            supplierView.put("id", null);
            supplierView.put("deleted", true);
            supplierView.put("name", order.getDeletedSupplierName() != null ? order.getDeletedSupplierName() : "Fournisseur supprimé");
            supplierView.put("city", order.getDeletedSupplierCity() != null ? order.getDeletedSupplierCity() : "");
        }
        Map<String, Object> map = mapper.toOrderBase(order);
        map.put("merchant", merchantView);
        map.put("supplier", supplierView);
        return map;
    }
}
