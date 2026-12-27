package ma.soukpro.api.service;

import java.time.Instant;
import java.time.Year;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import ma.soukpro.api.entity.Category;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.StatusHistoryEntry;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.NotificationType;
import ma.soukpro.api.enums.ProductStatus;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.CategoryRepository;
import ma.soukpro.api.repository.OrderRepository;
import ma.soukpro.api.repository.ProductRepository;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import ma.soukpro.api.security.CurrentUserService;
import ma.soukpro.api.util.PriceUtils;
import ma.soukpro.api.util.ReferenceData;
import ma.soukpro.api.util.TextUtils;
import ma.soukpro.api.util.ValidationUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SupplierManagementService {

    private final CurrentUserService currentUserService;
    private final SupplierRepository supplierRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final CategoryRepository categoryRepository;
    private final NotificationService notificationService;
    private final DtoMapper mapper;

    public SupplierManagementService(CurrentUserService currentUserService, SupplierRepository supplierRepository,
                                     UserRepository userRepository, ProductRepository productRepository,
                                     OrderRepository orderRepository, CategoryRepository categoryRepository,
                                     NotificationService notificationService, DtoMapper mapper) {
        this.currentUserService = currentUserService;
        this.supplierRepository = supplierRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.categoryRepository = categoryRepository;
        this.notificationService = notificationService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listForAdmin() {
        currentUserService.requireAdmin();
        List<Product> products = productRepository.findAll();
        List<Order> orders = orderRepository.findAll();
        Map<String, Category> categories = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        Map<String, User> userBySupplier = userRepository.findAll().stream()
                .filter(u -> u.getSupplierId() != null)
                .collect(Collectors.toMap(User::getSupplierId, u -> u, (a, b) -> a));

        return supplierRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(s -> withAdminStats(s, products, orders, categories, userBySupplier))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getForAdmin(String id) {
        currentUserService.requireAdmin();
        Supplier supplier = findOrThrow(id);
        return withAdminStats(supplier, productRepository.findBySupplierId(id), orderRepository.findBySupplierId(id),
                categoryRepository.findAll().stream().collect(Collectors.toMap(Category::getId, c -> c)),
                userRepository.findBySupplierId(id).map(u -> Map.of(id, u)).orElse(Map.of()));
    }

    @Transactional
    public Map<String, Object> decide(String id, String action, String reason) {
        currentUserService.requireAdmin();
        Supplier supplier = applySupplierAction(id, action, reason);
        return withAdminStats(supplier, productRepository.findBySupplierId(id), orderRepository.findBySupplierId(id),
                categoryRepository.findAll().stream().collect(Collectors.toMap(Category::getId, c -> c)),
                userRepository.findBySupplierId(id).map(u -> Map.of(id, u)).orElse(Map.of()));
    }

    @Transactional
    public Supplier applySupplierAction(String supplierId, String action, String reason) {
        Supplier supplier = findOrThrow(supplierId);
        SupplierStatus nextStatus = BusinessRules.nextSupplierStatus(supplier.getStatus(), action, reason);
        String cleanReason = "reject".equals(action) ? reason.trim() : null;
        Instant now = Instant.now();

        supplier.setStatus(nextStatus);
        if (nextStatus == SupplierStatus.APPROVED) {
            supplier.setVerified(true);
        }
        if (cleanReason != null) {
            supplier.setRejectionReason(cleanReason);
        }
        supplier.addHistory(new StatusHistoryEntry(nextStatus.name(), now, cleanReason, null));
        supplierRepository.save(supplier);

        userRepository.findBySupplierId(supplierId).ifPresent(account -> {
            String title;
            String message;
            switch (action) {
                case "approve" -> {
                    title = "Compte fournisseur approuvé";
                    message = "Votre compte est validé : vous pouvez publier vos produits.";
                }
                case "reject" -> {
                    title = "Demande d’inscription refusée";
                    message = "Motif : " + cleanReason;
                }
                case "suspend" -> {
                    title = "Compte fournisseur suspendu";
                    message = "Vos produits ne sont plus visibles. Contactez le support SoukPro.";
                }
                default -> {
                    title = "Compte fournisseur réactivé";
                    message = "Vos produits sont de nouveau visibles dans le catalogue.";
                }
            }
            notificationService.add(account.getId(), NotificationType.SUPPLIER_STATUS, title, message,
                    supplierId, null, null, null);
        });
        return supplier;
    }

    @Transactional(readOnly = true)
    public long countPending() {
        currentUserService.requireAdmin();
        return supplierRepository.countByStatus(SupplierStatus.PENDING);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getMyCompany() {
        var ctx = currentUserService.requireSupplier();
        return toCompany(ctx.supplier());
    }

    @Transactional
    public Map<String, Object> updateMyCompany(Map<String, Object> values) {
        var ctx = currentUserService.requireSupplier();
        Supplier supplier = ctx.supplier();
        User account = ctx.account();

        String name = TextUtils.collapseOrdinarySpaces(str(values.get("name")));
        String description = str(values.get("description"));
        String city = str(values.get("city"));
        String address = str(values.get("address"));
        String phone = str(values.get("phone"));

        if (name.length() < 2 || name.length() > 80) {
            throw ApiException.validation("Le nom doit faire entre 2 et 80 caractères.");
        }
        String nameKey = TextUtils.normalizeName(name);
        boolean duplicate = supplierRepository.findAll().stream()
                .anyMatch(s -> !s.getId().equals(supplier.getId()) && TextUtils.normalizeName(s.getName()).equals(nameKey));
        if (duplicate) {
            throw ApiException.conflict("duplicate_name", "Un autre fournisseur porte déjà ce nom.");
        }
        if (description.length() > 600) {
            throw ApiException.validation("La présentation ne doit pas dépasser 600 caractères.");
        }
        if (city.isEmpty() || (!ReferenceData.CITY_REGIONS.containsKey(city) && !city.equals(supplier.getCity()))) {
            throw ApiException.validation("Choisissez une ville.");
        }
        if (!ValidationUtils.isMoroccanPhone(phone)) {
            throw ApiException.validation("Saisissez un numéro marocain valide (ex. 05 22 00 00 00).");
        }

        int currentYear = Year.now().getValue();
        int since = supplier.getSince();
        if (values.get("since") != null && !String.valueOf(values.get("since")).isBlank()) {
            try {
                since = Integer.parseInt(String.valueOf(values.get("since")).trim());
            } catch (NumberFormatException ex) {
                throw ApiException.validation("L’année doit être comprise entre 1900 et " + currentYear + ".");
            }
            if (since < 1900 || since > currentYear) {
                throw ApiException.validation("L’année doit être comprise entre 1900 et " + currentYear + ".");
            }
        }

        String responseTime = values.get("responseTime") == null ? supplier.getResponseTime() : str(values.get("responseTime"));
        if (!ReferenceData.RESPONSE_TIMES.contains(responseTime)) {
            throw ApiException.validation("Choisissez un temps de réponse.");
        }

        String defaultColor = ReferenceData.LOGO_COLORS.contains(supplier.getLogoColor()) ? supplier.getLogoColor() : "primary";
        String logoColor = values.get("logoColor") == null ? defaultColor : str(values.get("logoColor"));
        if (!ReferenceData.LOGO_COLORS.contains(logoColor)) {
            throw ApiException.validation("Choisissez une couleur.");
        }

        supplier.setName(name);
        supplier.setDescription(description);
        supplier.setCity(city);
        supplier.setRegion(ReferenceData.CITY_REGIONS.getOrDefault(city, supplier.getRegion()));
        supplier.setAddress(address);
        supplier.setPhone(phone);
        supplier.setSince(since);
        supplier.setResponseTime(responseTime);
        supplier.setLogoColor(logoColor);
        supplierRepository.save(supplier);

        account.setBusinessName(name);
        userRepository.save(account);

        return toCompany(supplier);
    }

    private Supplier findOrThrow(String id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Fournisseur introuvable."));
    }

    private Map<String, Object> toCompany(Supplier supplier) {
        List<Product> products = productRepository.findBySupplierId(supplier.getId());
        Map<String, Object> map = mapper.toSupplierBase(supplier);
        map.put("canSell", supplier.getStatus() == SupplierStatus.APPROVED);
        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("total", products.size());
        counts.put("published", products.stream().filter(p -> p.getStatus() == ProductStatus.PUBLISHED).count());
        counts.put("pending", products.stream().filter(p -> p.getStatus() == ProductStatus.PENDING).count());
        counts.put("rejected", products.stream().filter(p -> p.getStatus() == ProductStatus.REJECTED).count());
        map.put("productCounts", counts);
        return map;
    }

    private Map<String, Object> withAdminStats(Supplier supplier, List<Product> allProducts, List<Order> allOrders,
                                               Map<String, Category> categories, Map<String, User> userBySupplier) {
        List<Product> products = allProducts.stream().filter(p -> supplier.getId().equals(p.getSupplierId())).toList();
        List<Order> orders = allOrders.stream().filter(o -> supplier.getId().equals(o.getSupplierId())).toList();
        double revenue = orders.stream()
                .filter(o -> BusinessRules.DELIVERED_STATUSES.contains(o.getStatus()))
                .map(Order::getTotal)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add)
                .doubleValue();
        Category cat = supplier.getBusinessCategory() == null ? null : categories.get(supplier.getBusinessCategory());

        Map<String, Object> map = mapper.toSupplierBase(supplier);
        map.put("businessCategoryName", cat == null ? "" : cat.getName());
        map.put("productCount", products.size());
        map.put("publicProductCount", products.stream().filter(p -> BusinessRules.isProductPublic(p, supplier)).count());
        map.put("orderCount", orders.size());
        map.put("revenue", PriceUtils.round2Double(java.math.BigDecimal.valueOf(revenue)));
        User user = userBySupplier.get(supplier.getId());
        map.put("userId", user == null ? null : user.getId());
        return map;
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw).trim();
    }
}
