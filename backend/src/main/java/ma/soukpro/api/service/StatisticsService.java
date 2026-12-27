package ma.soukpro.api.service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;
import ma.soukpro.api.entity.Category;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.entity.OrderItem;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.StatusHistoryEntry;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.OrderStatus;
import ma.soukpro.api.enums.ProductStatus;
import ma.soukpro.api.enums.Role;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.repository.CategoryRepository;
import ma.soukpro.api.repository.OrderRepository;
import ma.soukpro.api.repository.ProductRepository;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import ma.soukpro.api.security.CurrentUserService;
import ma.soukpro.api.util.PriceUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Dashboard & statistics figures mirroring frontend/src/services/statistics.js. */
@Service
public class StatisticsService {

    private static final DateTimeFormatter MONTH_LABEL = DateTimeFormatter.ofPattern("MMM", Locale.FRENCH);
    private static final DateTimeFormatter MONTH_YEAR_LABEL = DateTimeFormatter.ofPattern("MMM yy", Locale.FRENCH);
    private static final List<OrderStatus> STATUS_ORDER = List.of(
            OrderStatus.PENDING, OrderStatus.ACCEPTED, OrderStatus.PREPARING,
            OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.REFUSED, OrderStatus.CANCELLED);

    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final OrderRepository orderRepository;

    public StatisticsService(CurrentUserService currentUserService, UserRepository userRepository,
                             SupplierRepository supplierRepository, ProductRepository productRepository,
                             CategoryRepository categoryRepository, OrderRepository orderRepository) {
        this.currentUserService = currentUserService;
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> adminDashboard() {
        currentUserService.requireAdmin();
        Instant now = Instant.now();
        List<User> users = userRepository.findAll();
        List<Supplier> suppliers = supplierRepository.findAll();
        List<Product> products = productRepository.findAll();
        List<Order> orders = orderRepository.findAll();
        List<YearMonth> months = lastMonths(now, 6);

        Instant last30 = now.minus(Duration.ofDays(30));
        Instant prev30 = now.minus(Duration.ofDays(60));
        List<User> merchants = users.stream().filter(u -> u.getRole() == Role.MERCHANT).toList();
        List<Supplier> approved = suppliers.stream().filter(s -> s.getStatus() == SupplierStatus.APPROVED).toList();
        List<Product> published = products.stream().filter(p -> p.getStatus() == ProductStatus.PUBLISHED).toList();

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("suppliers", kpiEntry(approved.size(),
                trendOpt(countIn(approved.stream().map(Supplier::getCreatedAt).toList(), last30, now),
                        countIn(approved.stream().map(Supplier::getCreatedAt).toList(), prev30, last30))));
        kpis.put("merchants", kpiEntry(merchants.size(),
                trendOpt(countIn(merchants.stream().map(User::getCreatedAt).toList(), last30, now),
                        countIn(merchants.stream().map(User::getCreatedAt).toList(), prev30, last30))));
        kpis.put("products", kpiEntry(published.size(),
                trendOpt(countIn(published.stream().map(Product::getCreatedAt).toList(), last30, now),
                        countIn(published.stream().map(Product::getCreatedAt).toList(), prev30, last30))));
        kpis.put("pendingProducts", Map.of("value", products.stream().filter(p -> p.getStatus() == ProductStatus.PENDING).count()));
        kpis.put("orders", kpiEntry(orders.size(),
                trendOpt(countIn(orders.stream().map(Order::getCreatedAt).toList(), last30, now),
                        countIn(orders.stream().map(Order::getCreatedAt).toList(), prev30, last30))));
        kpis.put("pendingRequests", Map.of("value", suppliers.stream().filter(s -> s.getStatus() == SupplierStatus.PENDING).count()));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("kpis", kpis);
        result.put("summary", summarizeOrders(orders));
        result.put("ordersPerMonth", ordersPerMonth(orders, months));
        result.put("registrationsPerMonth", registrationsPerMonth(merchants, suppliers, months));
        result.put("ordersByStatus", ordersByStatus(orders));
        result.put("activity", recentActivity(users, suppliers, products, orders, 10));
        return result;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> adminStatistics(Instant from, Instant to) {
        currentUserService.requireAdmin();
        List<User> users = userRepository.findAll();
        List<Supplier> suppliers = supplierRepository.findAll();
        List<Product> products = productRepository.findAll();
        List<Category> categories = categoryRepository.findAll();
        List<Order> allOrders = orderRepository.findAll();

        List<Order> orders = filterRange(allOrders, from, to);
        Map<String, Object> figures = comparePeriods(allOrders, from, to);
        List<YearMonth> months = monthsBetween(from, to);
        List<User> merchants = users.stream().filter(u -> u.getRole() == Role.MERCHANT).toList();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("range", Map.of("from", from.toString(), "to", to.toString()));
        result.put("summary", summarizeOrders(orders));
        result.put("figures", figures);
        result.put("counts", Map.of(
                "suppliers", suppliers.stream().filter(s -> s.getStatus() == SupplierStatus.APPROVED).count(),
                "merchants", merchants.size(),
                "products", products.size(),
                "orders", orders.size()));
        result.put("perMonth", ordersPerMonth(orders, months));
        result.put("registrationsPerMonth", registrationsPerMonth(merchants, suppliers, months));
        result.put("topSuppliers", topSuppliers(suppliers, orders, 5));
        result.put("topCategories", topCategories(categories, products, orders, 5));
        result.put("ordersByCity", ordersByCity(orders, 8));
        result.put("ordersByStatus", ordersByStatus(orders));
        return result;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> supplierDashboard() {
        var ctx = currentUserService.requireSupplier();
        String supplierId = ctx.supplier().getId();
        Instant now = Instant.now();
        List<Order> orders = orderRepository.findBySupplierId(supplierId);
        List<Product> products = productRepository.findBySupplierId(supplierId);
        Map<String, Object> last30 = comparePeriods(orders, now.minus(Duration.ofDays(30)), now);
        Map<String, Object> summary = summarizeOrders(orders);

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("revenue", last30.get("revenue"));
        kpis.put("orders", last30.get("orders"));
        kpis.put("ordersToHandle", Map.of("value", summary.get("pending")));
        kpis.put("inProgress", Map.of("value", summary.get("inProgress")));
        kpis.put("publishedProducts", Map.of("value", products.stream().filter(p -> p.getStatus() == ProductStatus.PUBLISHED).count()));
        kpis.put("pendingProducts", Map.of("value", products.stream().filter(p -> p.getStatus() == ProductStatus.PENDING).count()));
        kpis.put("rejectedProducts", Map.of("value", products.stream().filter(p -> p.getStatus() == ProductStatus.REJECTED).count()));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("kpis", kpis);
        result.put("summary", summary);
        result.put("ordersPerMonth", ordersPerMonth(orders, lastMonths(now, 6)));
        result.put("ordersByStatus", ordersByStatus(orders));
        result.put("topProducts", topProducts(orders, 5));
        return result;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> supplierStatistics(Instant from, Instant to) {
        var ctx = currentUserService.requireSupplier();
        List<Order> allOrders = orderRepository.findBySupplierId(ctx.supplier().getId());
        List<Order> orders = filterRange(allOrders, from, to);
        Map<String, Object> figures = comparePeriods(allOrders, from, to);
        List<User> users = userRepository.findAll();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("range", Map.of("from", from.toString(), "to", to.toString()));
        result.put("summary", summarizeOrders(orders));
        result.put("figures", figures);
        result.put("perMonth", ordersPerMonth(orders, monthsBetween(from, to)));
        result.put("ordersByStatus", ordersByStatus(orders));
        result.put("topProducts", topProducts(orders, 8));
        result.put("topMerchants", topMerchants(users, orders, 8));
        result.put("ordersByCity", ordersByCity(orders, 8));
        return result;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> merchantDashboard() {
        User merchant = currentUserService.requireMerchant();
        Instant now = Instant.now();
        List<Order> orders = orderRepository.findByMerchantId(merchant.getId());
        Map<String, Object> last30 = comparePeriods(orders, now.minus(Duration.ofDays(30)), now);
        Map<String, Object> summary = summarizeOrders(orders);

        Map<String, Supplier> supplierById = supplierRepository.findAll().stream()
                .collect(Collectors.toMap(Supplier::getId, s -> s));

        Map<String, double[]> bySupplier = new HashMap<>();
        orders.stream()
                .filter(o -> o.getStatus() == OrderStatus.DELIVERED)
                .forEach(o -> {
                    double[] acc = bySupplier.computeIfAbsent(o.getSupplierId(), k -> new double[2]);
                    acc[0] += 1;
                    acc[1] += o.getTotal().doubleValue();
                });

        List<Map<String, Object>> topSuppliersOfMerchant = bySupplier.entrySet().stream()
                .map(entry -> {
                    Supplier s = supplierById.get(entry.getKey());
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", entry.getKey());
                    row.put("orders", (int) entry.getValue()[0]);
                    row.put("spent", PriceUtils.round2Double(BigDecimal.valueOf(entry.getValue()[1])));
                    row.put("name", s != null ? s.getName() : "Fournisseur supprimé");
                    row.put("city", s != null && s.getCity() != null ? s.getCity() : "");
                    row.put("public", s != null && s.getStatus() == SupplierStatus.APPROVED);
                    return row;
                })
                .sorted(Comparator.comparingDouble((Map<String, Object> r) -> ((Number) r.get("spent")).doubleValue()).reversed())
                .limit(5)
                .toList();

        long distinctSuppliers = orders.stream().map(Order::getSupplierId).distinct().count();
        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("spent", last30.get("revenue"));
        kpis.put("orders", last30.get("orders"));
        kpis.put("pending", Map.of("value", summary.get("pending")));
        kpis.put("inProgress", Map.of("value", summary.get("inProgress")));
        kpis.put("suppliers", Map.of("value", distinctSuppliers));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("kpis", kpis);
        result.put("summary", summary);
        result.put("spentPerMonth", ordersPerMonth(orders, lastMonths(now, 6)));
        result.put("topSuppliers", topSuppliersOfMerchant);
        return result;
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private double revenueOf(List<Order> orders) {
        return PriceUtils.round2Double(orders.stream()
                .filter(o -> o.getStatus() == OrderStatus.DELIVERED)
                .map(Order::getTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add));
    }

    private Map<String, Object> summarizeOrders(List<Order> orders) {
        long pending = orders.stream().filter(o -> BusinessRules.PENDING_STATUSES.contains(o.getStatus())).count();
        long inProgress = orders.stream().filter(o -> BusinessRules.IN_PROGRESS_STATUSES.contains(o.getStatus())).count();
        long delivered = orders.stream().filter(o -> BusinessRules.DELIVERED_STATUSES.contains(o.getStatus())).count();
        long closed = orders.stream().filter(o -> BusinessRules.CLOSED_STATUSES.contains(o.getStatus())).count();
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("total", orders.size());
        m.put("pending", pending);
        m.put("inProgress", inProgress);
        m.put("delivered", delivered);
        m.put("closed", closed);
        m.put("revenue", revenueOf(orders));
        return m;
    }

    private Map<String, Double> periodFigures(List<Order> orders) {
        double rev = revenueOf(orders);
        long delivered = orders.stream().filter(o -> o.getStatus() == OrderStatus.DELIVERED).count();
        long closed = orders.stream().filter(o -> BusinessRules.CLOSED_STATUSES.contains(o.getStatus())).count();
        int total = orders.size();
        long activeMerchants = orders.stream().map(Order::getMerchantId).distinct().count();
        Map<String, Double> m = new LinkedHashMap<>();
        m.put("revenue", rev);
        m.put("orders", (double) total);
        m.put("averageOrder", delivered > 0 ? PriceUtils.round2Double(BigDecimal.valueOf(rev / delivered)) : 0.0);
        m.put("closedRate", total > 0 ? Math.round((closed * 1000.0) / total) / 10.0 : 0.0);
        m.put("activeMerchants", (double) activeMerchants);
        return m;
    }

    private Map<String, Object> comparePeriods(List<Order> allOrders, Instant from, Instant to) {
        Duration span = Duration.between(from, to);
        Instant prevFrom = from.minus(span);
        List<Order> currentOrders = filterRange(allOrders, from, to);
        List<Order> prevOrders = allOrders.stream()
                .filter(o -> !o.getCreatedAt().isBefore(prevFrom) && o.getCreatedAt().isBefore(from))
                .toList();
        Map<String, Double> cur = periodFigures(currentOrders);
        Map<String, Double> prev = periodFigures(prevOrders);
        boolean hasPrev = !prevOrders.isEmpty();
        Map<String, Object> figures = new LinkedHashMap<>();
        cur.forEach((key, value) -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("value", value);
            entry.put("previous", prev.get(key));
            entry.put("trend", hasPrev ? trendOpt(value, prev.get(key)) : null);
            figures.put(key, entry);
        });
        return figures;
    }

    private List<Order> filterRange(List<Order> orders, Instant from, Instant to) {
        return orders.stream()
                .filter(o -> !o.getCreatedAt().isBefore(from) && !o.getCreatedAt().isAfter(to))
                .toList();
    }

    private long countIn(List<Instant> instants, Instant from, Instant to) {
        return instants.stream().filter(i -> !i.isBefore(from) && !i.isAfter(to)).count();
    }

    private Double trendOpt(double current, double previous) {
        if (previous == 0) return null;
        return Math.round(((current - previous) / previous) * 1000.0) / 10.0;
    }

    private Map<String, Object> kpiEntry(long value, Double trend) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("value", value);
        m.put("trend", trend);
        return m;
    }

    private List<YearMonth> lastMonths(Instant now, int count) {
        YearMonth end = YearMonth.from(now.atZone(ZoneOffset.UTC));
        YearMonth start = end.minusMonths(count - 1);
        List<YearMonth> list = new ArrayList<>();
        for (YearMonth m = start; !m.isAfter(end); m = m.plusMonths(1)) {
            list.add(m);
        }
        return list;
    }

    private List<YearMonth> monthsBetween(Instant from, Instant to) {
        YearMonth start = YearMonth.from(from.atZone(ZoneOffset.UTC));
        YearMonth end = YearMonth.from(to.atZone(ZoneOffset.UTC));
        List<YearMonth> list = new ArrayList<>();
        for (YearMonth m = start; !m.isAfter(end); m = m.plusMonths(1)) {
            list.add(m);
        }
        return list;
    }

    private String formatMonth(YearMonth ym, boolean spansYears) {
        LocalDate d = ym.atDay(1);
        String raw = (spansYears ? MONTH_YEAR_LABEL : MONTH_LABEL).format(d);
        return raw.isEmpty() ? raw : Character.toUpperCase(raw.charAt(0)) + raw.substring(1);
    }

    private List<Map<String, Object>> ordersPerMonth(List<Order> orders, List<YearMonth> months) {
        boolean spansYears = months.size() > 1 && months.get(0).getYear() != months.get(months.size() - 1).getYear();
        return months.stream().map(ym -> {
            List<Order> inMonth = orders.stream()
                    .filter(o -> YearMonth.from(o.getCreatedAt().atZone(ZoneOffset.UTC)).equals(ym))
                    .toList();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("month", ym.toString());
            m.put("label", formatMonth(ym, spansYears));
            m.put("orders", inMonth.size());
            m.put("revenue", revenueOf(inMonth));
            return m;
        }).toList();
    }

    private List<Map<String, Object>> registrationsPerMonth(List<User> merchants, List<Supplier> suppliers, List<YearMonth> months) {
        boolean spansYears = months.size() > 1 && months.get(0).getYear() != months.get(months.size() - 1).getYear();
        return months.stream().map(ym -> {
            long mCount = merchants.stream().filter(u -> YearMonth.from(u.getCreatedAt().atZone(ZoneOffset.UTC)).equals(ym)).count();
            long sCount = suppliers.stream().filter(s -> YearMonth.from(s.getCreatedAt().atZone(ZoneOffset.UTC)).equals(ym)).count();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("month", ym.toString());
            m.put("label", formatMonth(ym, spansYears));
            m.put("merchants", mCount);
            m.put("suppliers", sCount);
            return m;
        }).toList();
    }

    private List<Map<String, Object>> ordersByStatus(List<Order> orders) {
        return STATUS_ORDER.stream().map(st -> {
            String label = switch (st) {
                case PENDING -> "En attente";
                case ACCEPTED -> "Acceptée";
                case PREPARING -> "En préparation";
                case SHIPPED -> "Expédiée";
                case DELIVERED -> "Livrée";
                case REFUSED -> "Refusée";
                case CANCELLED -> "Annulée";
            };
            long count = orders.stream().filter(o -> o.getStatus() == st).count();
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("status", st.name());
            m.put("label", label);
            m.put("count", count);
            return m;
        }).toList();
    }

    private List<Map<String, Object>> topSuppliers(List<Supplier> suppliers, List<Order> orders, int limit) {
        return suppliers.stream().map(s -> {
            List<Order> own = orders.stream().filter(o -> s.getId().equals(o.getSupplierId())).toList();
            if (own.isEmpty()) return null;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("name", s.getName());
            m.put("orders", own.size());
            m.put("revenue", revenueOf(own));
            return m;
        }).filter(java.util.Objects::nonNull)
                .sorted(Comparator.comparingDouble((Map<String, Object> m) -> ((Number) m.get("revenue")).doubleValue()).reversed()
                        .thenComparing(Comparator.comparingInt((Map<String, Object> m) -> ((Number) m.get("orders")).intValue()).reversed()))
                .limit(limit)
                .toList();
    }

    private List<Map<String, Object>> topCategories(List<Category> categories, List<Product> products, List<Order> orders, int limit) {
        Map<String, String> productCat = products.stream().collect(Collectors.toMap(Product::getId, Product::getCategory));
        Map<String, double[]> totals = new HashMap<>();
        orders.stream().filter(o -> o.getStatus() == OrderStatus.DELIVERED).forEach(o -> {
            for (OrderItem line : o.getLines()) {
                String catId = productCat.get(line.getProductId());
                if (catId != null) {
                    double[] acc = totals.computeIfAbsent(catId, k -> new double[2]);
                    acc[0] += line.getLineTotal().doubleValue();
                    acc[1] += line.getQuantity();
                }
            }
        });
        return categories.stream()
                .filter(c -> totals.containsKey(c.getId()))
                .map(c -> {
                    double[] acc = totals.get(c.getId());
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", c.getId());
                    m.put("name", c.getName());
                    m.put("revenue", PriceUtils.round2Double(BigDecimal.valueOf(acc[0])));
                    m.put("units", (int) acc[1]);
                    return m;
                })
                .sorted(Comparator.comparingDouble((Map<String, Object> m) -> ((Number) m.get("revenue")).doubleValue()).reversed())
                .limit(limit)
                .toList();
    }

    private List<Map<String, Object>> topProducts(List<Order> orders, int limit) {
        Map<String, Object[]> totals = new HashMap<>();
        orders.stream().filter(o -> o.getStatus() == OrderStatus.DELIVERED).forEach(o -> {
            for (OrderItem line : o.getLines()) {
                Object[] acc = totals.computeIfAbsent(line.getProductId(), k -> new Object[]{line.getProductName(), 0, 0.0});
                acc[1] = (Integer) acc[1] + line.getQuantity();
                acc[2] = (Double) acc[2] + line.getLineTotal().doubleValue();
            }
        });
        return totals.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", e.getKey());
                    m.put("name", e.getValue()[0]);
                    m.put("units", e.getValue()[1]);
                    m.put("revenue", PriceUtils.round2Double(BigDecimal.valueOf((Double) e.getValue()[2])));
                    return m;
                })
                .sorted(Comparator.comparingDouble((Map<String, Object> m) -> ((Number) m.get("revenue")).doubleValue()).reversed())
                .limit(limit)
                .toList();
    }

    private List<Map<String, Object>> topMerchants(List<User> users, List<Order> orders, int limit) {
        Map<String, User> userById = users.stream().collect(Collectors.toMap(User::getId, u -> u));
        Map<String, List<Order>> byMerchant = orders.stream().collect(Collectors.groupingBy(Order::getMerchantId));
        return byMerchant.entrySet().stream().map(e -> {
            User merchant = userById.get(e.getKey());
            List<Order> own = e.getValue();
            String name = merchant != null && merchant.getBusinessName() != null ? merchant.getBusinessName()
                    : (own.get(0).getDeletedMerchantBusinessName() != null ? own.get(0).getDeletedMerchantBusinessName() : "Compte supprimé");
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", e.getKey());
            m.put("name", name);
            m.put("city", own.get(0).getCity());
            m.put("orders", own.size());
            m.put("revenue", revenueOf(own));
            return m;
        }).sorted(Comparator.comparingDouble((Map<String, Object> m) -> ((Number) m.get("revenue")).doubleValue()).reversed())
                .limit(limit)
                .toList();
    }

    private List<Map<String, Object>> ordersByCity(List<Order> orders, int limit) {
        Map<String, Long> counts = orders.stream()
                .collect(Collectors.groupingBy(Order::getCity, Collectors.counting()));
        return counts.entrySet().stream()
                .map(e -> Map.<String, Object>of("city", e.getKey(), "orders", e.getValue()))
                .sorted(Comparator.comparingLong((Map<String, Object> m) -> ((Number) m.get("orders")).longValue()).reversed()
                        .thenComparing(m -> String.valueOf(m.get("city")), String.CASE_INSENSITIVE_ORDER))
                .limit(limit)
                .toList();
    }

    private List<Map<String, Object>> recentActivity(List<User> users, List<Supplier> suppliers,
                                                     List<Product> products, List<Order> orders, int limit) {
        Map<String, User> userById = users.stream().collect(Collectors.toMap(User::getId, u -> u));
        Map<String, Supplier> supplierById = suppliers.stream().collect(Collectors.toMap(Supplier::getId, s -> s));
        List<Map<String, Object>> events = new ArrayList<>();

        for (Order o : orders) {
            User m = userById.get(o.getMerchantId());
            Supplier s = supplierById.get(o.getSupplierId());
            String merchantName = m != null && m.getBusinessName() != null ? m.getBusinessName()
                    : (o.getDeletedMerchantBusinessName() != null ? o.getDeletedMerchantBusinessName() : "Un commerçant");
            String supplierName = s != null ? s.getName()
                    : (o.getDeletedSupplierName() != null ? o.getDeletedSupplierName() : "Un fournisseur");
            events.add(event(o.getId() + "-created", "order", o.getCreatedAt(),
                    "Nouvelle commande " + o.getId(), merchantName + " chez " + supplierName,
                    "/admin/commandes?commande=" + o.getId()));
            if (!o.getHistory().isEmpty()) {
                StatusHistoryEntry last = o.getHistory().get(o.getHistory().size() - 1);
                if (Set.of("DELIVERED", "REFUSED", "CANCELLED").contains(last.getStatus())) {
                    String type = "DELIVERED".equals(last.getStatus()) ? "order-delivered" : "order-closed";
                    String label = switch (last.getStatus()) {
                        case "DELIVERED" -> "livrée";
                        case "REFUSED" -> "refusée";
                        default -> "annulée";
                    };
                    events.add(event(o.getId() + "-" + last.getStatus(), type, last.getAt(),
                            "Commande " + o.getId() + " " + label, supplierName,
                            "/admin/commandes?commande=" + o.getId()));
                }
            }
        }

        for (Supplier s : suppliers) {
            List<StatusHistoryEntry> hist = s.getHistory();
            for (int i = 0; i < hist.size(); i++) {
                StatusHistoryEntry step = hist.get(i);
                boolean reactivated = "APPROVED".equals(step.getStatus()) && i > 0 && "SUSPENDED".equals(hist.get(i - 1).getStatus());
                String type = reactivated ? "supplier-reactivated" : switch (step.getStatus()) {
                    case "PENDING" -> "supplier-request";
                    case "APPROVED" -> "supplier-approved";
                    case "REJECTED" -> "supplier-rejected";
                    default -> "supplier-suspended";
                };
                String title = reactivated ? "Fournisseur réactivé" : switch (step.getStatus()) {
                    case "PENDING" -> "Demande fournisseur";
                    case "APPROVED" -> "Fournisseur approuvé";
                    case "REJECTED" -> "Demande fournisseur rejetée";
                    default -> "Fournisseur suspendu";
                };
                events.add(event(s.getId() + "-" + i, type, step.getAt(), title,
                        s.getName() + " (" + s.getCity() + ")",
                        "/admin/fournisseurs?fournisseur=" + s.getId()));
            }
        }

        for (Product p : products) {
            if (!p.getHistory().isEmpty() && "PENDING".equals(p.getHistory().get(0).getStatus())) {
                Supplier s = supplierById.get(p.getSupplierId());
                String sName = s != null ? s.getName() : "Un fournisseur";
                for (int i = 0; i < p.getHistory().size(); i++) {
                    StatusHistoryEntry step = p.getHistory().get(i);
                    String type = switch (step.getStatus()) {
                        case "PENDING" -> "product-submitted";
                        case "PUBLISHED" -> "product-approved";
                        default -> "product-rejected";
                    };
                    String title = switch (step.getStatus()) {
                        case "PENDING" -> "Nouveau produit à valider";
                        case "PUBLISHED" -> "Produit publié";
                        default -> "Produit refusé";
                    };
                    events.add(event(p.getId() + "-" + i, type, step.getAt(), title,
                            p.getName() + ", " + sName,
                            "/admin/produits?produit=" + p.getId()));
                }
            }
        }

        for (User u : users) {
            if (u.getRole() != Role.MERCHANT) continue;
            events.add(event(u.getId() + "-created", "merchant", u.getCreatedAt(),
                    "Nouveau commerçant", (u.getBusinessName() != null ? u.getBusinessName() : u.getName()) + " (" + u.getCity() + ")",
                    "/admin/utilisateurs?compte=" + u.getId()));
            for (int i = 0; i < u.getHistory().size(); i++) {
                StatusHistoryEntry step = u.getHistory().get(i);
                boolean suspended = "SUSPENDED".equals(step.getStatus());
                events.add(event(u.getId() + "-" + i, suspended ? "account-suspended" : "account-reactivated",
                        step.getAt(), suspended ? "Compte suspendu" : "Compte réactivé",
                        u.getBusinessName() != null ? u.getBusinessName() : u.getName(),
                        "/admin/utilisateurs?compte=" + u.getId()));
            }
        }

        return events.stream()
                .sorted(Comparator.comparing((Map<String, Object> m) -> String.valueOf(m.get("at"))).reversed())
                .limit(limit)
                .toList();
    }

    private Map<String, Object> event(String id, String type, Instant at, String title, String detail, String to) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);
        m.put("type", type);
        m.put("at", at.toString());
        m.put("title", title);
        m.put("detail", detail);
        m.put("to", to);
        return m;
    }
}
