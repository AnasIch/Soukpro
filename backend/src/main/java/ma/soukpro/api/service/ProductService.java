package ma.soukpro.api.service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import ma.soukpro.api.entity.Category;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.entity.OrderItem;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.StatusHistoryEntry;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.enums.NotificationType;
import ma.soukpro.api.enums.ProductStatus;
import ma.soukpro.api.enums.StockLevel;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.CategoryRepository;
import ma.soukpro.api.repository.NotificationRepository;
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

@Service
public class ProductService {

    private final CurrentUserService currentUserService;
    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;
    private final DtoMapper mapper;

    public ProductService(CurrentUserService currentUserService, ProductRepository productRepository,
                          SupplierRepository supplierRepository, CategoryRepository categoryRepository,
                          OrderRepository orderRepository, UserRepository userRepository,
                          NotificationRepository notificationRepository, NotificationService notificationService,
                          DtoMapper mapper) {
        this.currentUserService = currentUserService;
        this.productRepository = productRepository;
        this.supplierRepository = supplierRepository;
        this.categoryRepository = categoryRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
        this.mapper = mapper;
    }

    // ── Admin moderation ─────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listForAdmin() {
        currentUserService.requireAdmin();
        Map<String, Supplier> suppliers = supplierRepository.findAll().stream()
                .collect(Collectors.toMap(Supplier::getId, s -> s));
        Map<String, Category> categories = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        List<Order> orders = orderRepository.findAll();
        return productRepository.findAll().stream()
                .map(p -> toAdminProduct(p, suppliers.get(p.getSupplierId()), categories.get(p.getCategory()), orders))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getForAdmin(String id) {
        currentUserService.requireAdmin();
        Product product = productRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        Supplier supplier = supplierRepository.findById(product.getSupplierId()).orElse(null);
        Category category = categoryRepository.findById(product.getCategory()).orElse(null);
        return toAdminProduct(product, supplier, category, orderRepository.findAll());
    }

    @Transactional
    public Map<String, Object> decide(String id, String action, String reason) {
        currentUserService.requireAdmin();
        Product product = productRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        ProductStatus nextStatus = BusinessRules.nextProductStatus(product.getStatus(), action, reason);
        String cleanReason = "reject".equals(action) ? reason.trim() : null;

        product.setStatus(nextStatus);
        product.setRejectionReason(cleanReason);
        product.addHistory(new StatusHistoryEntry(nextStatus.name(), Instant.now(), cleanReason, null));
        productRepository.save(product);

        userRepository.findBySupplierId(product.getSupplierId()).ifPresent(account -> {
            String title = "approve".equals(action) ? "Produit publié" : "Produit refusé";
            String msg = "approve".equals(action)
                    ? "« " + product.getName() + " » est maintenant visible dans le catalogue."
                    : "« " + product.getName() + " » n’a pas été publié. Motif : " + cleanReason;
            notificationService.add(account.getId(), NotificationType.PRODUCT_DECISION, title, msg,
                    null, product.getId(), null, null);
        });

        Supplier supplier = supplierRepository.findById(product.getSupplierId()).orElse(null);
        Category category = categoryRepository.findById(product.getCategory()).orElse(null);
        return toAdminProduct(product, supplier, category, orderRepository.findAll());
    }

    @Transactional
    public void deleteAsAdmin(String id) {
        currentUserService.requireAdmin();
        Product product = productRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        productRepository.delete(product);
        notificationRepository.deleteByRecipientAndProductId(NotificationService.ADMIN_INBOX, id);
        userRepository.findBySupplierId(product.getSupplierId()).ifPresent(account ->
                notificationService.add(account.getId(), NotificationType.PRODUCT_DELETED,
                        "Produit supprimé",
                        "« " + product.getName() + " » a été retiré de SoukPro par l’administration.",
                        null, null, null, null));
    }

    @Transactional(readOnly = true)
    public long countPending() {
        currentUserService.requireAdmin();
        return productRepository.countByStatus(ProductStatus.PENDING);
    }

    // ── Supplier CRUD ────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listMine() {
        var ctx = currentUserService.requireSupplier();
        Map<String, Category> categories = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        List<Order> orders = orderRepository.findBySupplierId(ctx.supplier().getId());
        return productRepository.findBySupplierIdOrderByCreatedAtDesc(ctx.supplier().getId()).stream()
                .map(p -> toSupplierProduct(p, ctx.supplier(), categories.get(p.getCategory()), orders))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getMine(String id) {
        var ctx = currentUserService.requireSupplier();
        Product product = productRepository.findByIdAndSupplierId(id, ctx.supplier().getId())
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        Category category = categoryRepository.findById(product.getCategory()).orElse(null);
        return toSupplierProduct(product, ctx.supplier(), category, orderRepository.findBySupplierId(ctx.supplier().getId()));
    }

    @Transactional
    public Map<String, Object> createMine(Map<String, Object> values) {
        var ctx = currentUserService.requireSupplier();
        requireSeller(ctx.supplier());
        CleanedProduct clean = cleanProductValues(values);
        String id = TextUtils.uniqueSlug(clean.name, productRepository.findAll().stream().map(Product::getId).toList());
        Instant now = Instant.now();

        Product product = new Product(
                id,
                ctx.supplier().getId(),
                clean.category,
                clean.name,
                clean.brand,
                clean.description,
                clean.price,
                clean.unit,
                TextUtils.pluralUnit(clean.unit),
                clean.minQuantity,
                clean.stock,
                clean.stockQuantity,
                clean.photo,
                clean.alt,
                0.0, 0, 0, false,
                ProductStatus.PENDING,
                null,
                now);
        product.addHistory(new StatusHistoryEntry("PENDING", now, null, null));
        product.replacePriceRanges(PriceUtils.buildDefaultTiers(product));
        productRepository.save(product);

        askReview(ctx.supplier(), product, false);
        Category category = categoryRepository.findById(product.getCategory()).orElse(null);
        return toSupplierProduct(product, ctx.supplier(), category, List.of());
    }

    @Transactional
    public Map<String, Object> updateMine(String id, Map<String, Object> values) {
        var ctx = currentUserService.requireSupplier();
        requireSeller(ctx.supplier());
        Product product = productRepository.findByIdAndSupplierId(id, ctx.supplier().getId())
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        CleanedProduct clean = cleanProductValues(values);

        boolean sentToReview = product.getStatus() == ProductStatus.REJECTED
                || (product.getStatus() == ProductStatus.PUBLISHED && BusinessRules.needsProductReview(
                        product, clean.name, clean.category, clean.brand, clean.unit,
                        clean.description, clean.photo, clean.alt));

        product.setName(clean.name);
        product.setCategory(clean.category);
        product.setBrand(clean.brand);
        product.setUnit(clean.unit);
        product.setUnitPlural(TextUtils.pluralUnit(clean.unit));
        product.setPrice(clean.price);
        product.setMinQuantity(clean.minQuantity);
        product.setStock(clean.stock);
        if (clean.stockQuantity != null) product.setStockQuantity(clean.stockQuantity);
        product.setDescription(clean.description);
        product.setPhoto(clean.photo);
        product.setAlt(clean.alt);
        product.setUpdatedAt(Instant.now());
        product.replacePriceRanges(PriceUtils.buildDefaultTiers(product));

        if (sentToReview) {
            product.setStatus(ProductStatus.PENDING);
            product.setRejectionReason(null);
            product.addHistory(new StatusHistoryEntry("PENDING", Instant.now(), null, null));
        }
        productRepository.save(product);

        if (sentToReview) {
            askReview(ctx.supplier(), product, true);
        }

        Category category = categoryRepository.findById(product.getCategory()).orElse(null);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("product", toSupplierProduct(product, ctx.supplier(), category,
                orderRepository.findBySupplierId(ctx.supplier().getId())));
        result.put("sentToReview", sentToReview);
        return result;
    }

    @Transactional
    public void deleteMine(String id) {
        var ctx = currentUserService.requireSupplier();
        Product product = productRepository.findByIdAndSupplierId(id, ctx.supplier().getId())
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        productRepository.delete(product);
        notificationRepository.deleteByRecipientAndProductId(NotificationService.ADMIN_INBOX, id);
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private void requireSeller(Supplier supplier) {
        if (supplier.getStatus() != SupplierStatus.APPROVED) {
            throw ApiException.forbidden("supplier_not_approved",
                    "Vous pourrez proposer des produits dès que SoukPro aura validé votre compte.");
        }
    }

    private void askReview(Supplier supplier, Product product, boolean changed) {
        notificationService.add(
                NotificationService.ADMIN_INBOX,
                NotificationType.PRODUCT_REVIEW,
                changed ? "Produit modifié à valider" : "Nouveau produit à valider",
                supplier.getName() + (changed ? " a modifié « " : " propose « ") + product.getName() + " ».",
                null, product.getId(), null, null);
    }

    private Map<String, Object> toAdminProduct(Product product, Supplier supplier, Category category, List<Order> orders) {
        List<Map<String, Object>> tiers = mapper.toPriceTiers(product);
        boolean visible = BusinessRules.isProductPublic(product, supplier);
        long orderCount = orders.stream()
                .filter(o -> o.getLines().stream().anyMatch(l -> product.getId().equals(l.getProductId())))
                .count();
        double priceMin = tiers.stream().mapToDouble(t -> ((Number) t.get("price")).doubleValue()).min().orElse(0);
        double priceMax = tiers.stream().mapToDouble(t -> ((Number) t.get("price")).doubleValue()).max().orElse(0);

        String hiddenReason = null;
        if (!visible) {
            if (product.getStatus() == ProductStatus.PENDING) hiddenReason = "En attente de votre validation";
            else if (product.getStatus() == ProductStatus.REJECTED) hiddenReason = "Refusé par l’administration";
            else if (supplier != null) {
                hiddenReason = switch (supplier.getStatus()) {
                    case PENDING -> "Fournisseur en attente de validation";
                    case REJECTED -> "Fournisseur rejeté";
                    case SUSPENDED -> "Fournisseur suspendu";
                    default -> "Produit non publié";
                };
            } else hiddenReason = "Produit non publié";
        }

        Map<String, Object> map = mapper.toProductBase(product);
        map.put("categoryName", category == null ? "Sans catégorie" : category.getName());
        map.put("supplier", supplier == null ? Map.of() : Map.of(
                "id", supplier.getId(),
                "name", supplier.getName(),
                "city", supplier.getCity(),
                "status", supplier.getStatus().name()));
        map.put("priceMin", priceMin);
        map.put("priceMax", priceMax);
        map.put("visible", visible);
        map.put("orderCount", orderCount);
        map.put("hiddenReason", hiddenReason);
        return map;
    }

    private Map<String, Object> toSupplierProduct(Product product, Supplier supplier, Category category, List<Order> orders) {
        boolean visible = BusinessRules.isProductPublic(product, supplier);
        List<Order> productOrders = orders.stream()
                .filter(o -> o.getLines().stream().anyMatch(l -> product.getId().equals(l.getProductId())))
                .toList();
        List<OrderItem> deliveredLines = productOrders.stream()
                .filter(o -> BusinessRules.DELIVERED_STATUSES.contains(o.getStatus()))
                .flatMap(o -> o.getLines().stream().filter(l -> product.getId().equals(l.getProductId())))
                .toList();
        int unitsSold = deliveredLines.stream().mapToInt(OrderItem::getQuantity).sum();
        BigDecimal revenue = deliveredLines.stream().map(OrderItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String hiddenReason = null;
        if (!visible) {
            hiddenReason = switch (product.getStatus()) {
                case PENDING -> "En attente de validation par SoukPro";
                case REJECTED -> "Refusé : corrigez-le puis renvoyez-le";
                default -> "Votre compte fournisseur n’est pas encore validé";
            };
        }

        Map<String, Object> map = mapper.toProductBase(product);
        map.put("categoryName", category == null ? "Sans catégorie" : category.getName());
        map.put("visible", visible);
        map.put("hiddenReason", hiddenReason);
        map.put("orderCount", productOrders.size());
        map.put("unitsSold", unitsSold);
        map.put("revenue", PriceUtils.round2Double(revenue));
        return map;
    }

    private record CleanedProduct(String name, String category, String brand, String unit, BigDecimal price,
                                  int minQuantity, StockLevel stock, Integer stockQuantity, String description,
                                  String photo, String alt) {}

    private CleanedProduct cleanProductValues(Map<String, Object> values) {
        if (values == null) throw ApiException.validation("Informations produit manquantes.");
        String name = TextUtils.collapseOrdinarySpaces(str(values.get("name")));
        if (name.length() < 3 || name.length() > 120) {
            throw ApiException.validation("Le nom doit faire entre 3 et 120 caractères.");
        }
        String category = str(values.get("category"));
        if (!categoryRepository.existsById(category)) {
            throw ApiException.validation("Choisissez une catégorie.");
        }
        String unit = TextUtils.collapseOrdinarySpaces(str(values.get("unit"))).toLowerCase();
        if (unit.isEmpty()) {
            throw ApiException.validation("Indiquez l’unité de vente (carton, sac, bidon…).");
        }
        BigDecimal price;
        try {
            price = new BigDecimal(String.valueOf(values.get("price")).trim());
        } catch (Exception ex) {
            throw ApiException.validation("Indiquez un prix supérieur à 0 MAD.");
        }
        if (price.compareTo(BigDecimal.ZERO) <= 0 || price.compareTo(BigDecimal.valueOf(1_000_000)) > 0) {
            throw ApiException.validation("Indiquez un prix supérieur à 0 MAD.");
        }
        int minQuantity;
        try {
            double d = Double.parseDouble(String.valueOf(values.get("minQuantity")).trim());
            if (d != Math.floor(d) || d < 1 || d > 10_000) throw new IllegalArgumentException();
            minQuantity = (int) d;
        } catch (Exception ex) {
            throw ApiException.validation("La quantité minimum est un nombre entier d’au moins 1.");
        }
        StockLevel stock;
        try {
            stock = StockLevel.fromValue(str(values.get("stock")));
            if (stock == null) throw new IllegalArgumentException();
        } catch (IllegalArgumentException ex) {
            throw ApiException.validation("Choisissez l’état du stock.");
        }
        Integer stockQuantity = null;
        if (values.get("stockQuantity") != null && !String.valueOf(values.get("stockQuantity")).isBlank()) {
            try {
                stockQuantity = Integer.parseInt(String.valueOf(values.get("stockQuantity")).trim());
                if (stockQuantity < 0) throw new IllegalArgumentException();
            } catch (Exception ex) {
                throw ApiException.validation("La quantité en stock doit être un entier positif ou nul.");
            }
        }
        String description = values.get("description") == null ? "" : String.valueOf(values.get("description")).trim();
        if (description.length() > 1000) {
            throw ApiException.validation("La description ne doit pas dépasser 1 000 caractères.");
        }
        String photo = str(values.get("photo"));
        if (photo.isEmpty()) {
            throw ApiException.validation("Choisissez une photo.");
        }
        if (photo.startsWith("data:")) {
            if (!ValidationUtils.isValidDataImagePrefix(photo)) {
                throw ApiException.validation("Format de photo non accepté.");
            }
            if (photo.length() > ValidationUtils.PHOTO_MAX_LENGTH) {
                throw ApiException.validation("Photo trop lourde : choisissez une image plus petite.");
            }
        }
        String brand = TextUtils.collapseOrdinarySpaces(str(values.get("brand")));
        String alt = TextUtils.collapseOrdinarySpaces(str(values.get("alt")));
        if (alt.isEmpty()) alt = name;

        return new CleanedProduct(name, category, brand, unit, PriceUtils.round2(price),
                minQuantity, stock, stockQuantity, description, photo, alt);
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw).trim();
    }
}
