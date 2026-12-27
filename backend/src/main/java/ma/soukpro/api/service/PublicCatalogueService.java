package ma.soukpro.api.service;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;
import ma.soukpro.api.entity.Category;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.CategoryRepository;
import ma.soukpro.api.repository.ProductRepository;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.util.ReferenceData;
import ma.soukpro.api.util.TextUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Public catalogue endpoints: only approved suppliers & their published products are exposed. */
@Service
public class PublicCatalogueService {

    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final DtoMapper mapper;

    public PublicCatalogueService(SupplierRepository supplierRepository, ProductRepository productRepository,
                                  CategoryRepository categoryRepository, DtoMapper mapper) {
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listCategories(boolean grouped) {
        List<Category> categories = categoryRepository.findAll();
        List<Supplier> publicSuppliers = supplierRepository.findAll().stream().filter(BusinessRules::isSupplierPublic).toList();
        Map<String, Supplier> supplierById = publicSuppliers.stream().collect(Collectors.toMap(Supplier::getId, s -> s));
        List<Product> publicProducts = productRepository.findAll().stream()
                .filter(p -> BusinessRules.isProductPublic(p, supplierById.get(p.getSupplierId())))
                .toList();
        Map<String, Long> countByCategory = publicProducts.stream()
                .collect(Collectors.groupingBy(Product::getCategory, Collectors.counting()));

        List<Map<String, Object>> categoryViews = categories.stream().map(c -> {
            var group = ReferenceData.findGroup(c.getGroupe());
            Map<String, Object> m = mapper.toCategoryBase(c);
            m.put("productCount", countByCategory.getOrDefault(c.getSlug(), 0L));
            m.put("family", group == null ? null : Map.of("id", group.id(), "label", group.label(), "tone", group.tone()));
            return m;
        }).toList();

        if (!grouped) {
            return categoryViews;
        }
        return ReferenceData.CATEGORY_GROUPS.stream()
                .sorted(Comparator.comparingInt(ReferenceData.CategoryGroupInfo::order))
                .map(group -> {
                    List<Map<String, Object>> members = categoryViews.stream()
                            .filter(c -> group.id().equals(c.get("groupe")))
                            .toList();
                    long totalProducts = members.stream()
                            .mapToLong(c -> ((Number) c.get("productCount")).longValue())
                            .sum();
                    Map<String, Object> fam = new LinkedHashMap<>();
                    fam.put("id", group.id());
                    fam.put("label", group.label());
                    fam.put("description", group.description());
                    fam.put("tone", group.tone());
                    fam.put("order", group.order());
                    fam.put("categories", members);
                    fam.put("productCount", totalProducts);
                    return fam;
                })
                .filter(fam -> !((List<?>) fam.get("categories")).isEmpty())
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listProducts(String q, String category, String city, String region,
                                                  String brand, BigDecimal minPrice, BigDecimal maxPrice, String sort) {
        Map<String, Supplier> supplierById = supplierRepository.findAll().stream()
                .collect(Collectors.toMap(Supplier::getId, s -> s));
        Map<String, Category> categoryBySlug = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getSlug, c -> c));
        String queryKey = q == null ? "" : TextUtils.normalizeName(q);

        Comparator<Product> comparator = switch (sort == null ? "" : sort) {
            case "price_asc" -> Comparator.comparing(Product::getPrice);
            case "price_desc" -> Comparator.comparing(Product::getPrice).reversed();
            case "newest" -> Comparator.comparing(Product::getCreatedAt).reversed();
            default -> Comparator.comparingInt(Product::getSales).reversed();
        };

        return productRepository.findAll().stream()
                .filter(p -> BusinessRules.isProductPublic(p, supplierById.get(p.getSupplierId())))
                .filter(p -> {
                    Supplier s = supplierById.get(p.getSupplierId());
                    if (!queryKey.isEmpty()) {
                        String hay = TextUtils.normalizeName(p.getName() + " " + p.getBrand() + " "
                                + (p.getDescription() == null ? "" : p.getDescription()) + " " + s.getName());
                        if (!hay.contains(queryKey)) return false;
                    }
                    if (category != null && !category.isBlank() && !category.equals(p.getCategory())) return false;
                    if (city != null && !city.isBlank() && !city.equalsIgnoreCase(s.getCity())) return false;
                    if (region != null && !region.isBlank() && !region.equalsIgnoreCase(s.getRegion())) return false;
                    if (brand != null && !brand.isBlank() && !brand.equalsIgnoreCase(p.getBrand())) return false;
                    if (minPrice != null && p.getPrice().compareTo(minPrice) < 0) return false;
                    if (maxPrice != null && p.getPrice().compareTo(maxPrice) > 0) return false;
                    return true;
                })
                .sorted(comparator)
                .map(p -> toPublicProduct(p, supplierById.get(p.getSupplierId()), categoryBySlug.get(p.getCategory())))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getProduct(String id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Produit introuvable."));
        Supplier supplier = supplierRepository.findById(product.getSupplierId()).orElse(null);
        if (!BusinessRules.isProductPublic(product, supplier)) {
            throw ApiException.notFound("Produit introuvable.");
        }
        Category category = categoryRepository.findBySlug(product.getCategory()).orElse(null);
        return toPublicProduct(product, supplier, category);
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listSuppliers() {
        List<Supplier> publicSuppliers = supplierRepository.findAll().stream()
                .filter(BusinessRules::isSupplierPublic)
                .toList();
        Map<String, Category> categories = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getSlug, c -> c));
        List<Product> products = productRepository.findAll();

        return publicSuppliers.stream()
                .map(s -> toPublicSupplier(s, products, categories))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getSupplier(String id) {
        Supplier supplier = supplierRepository.findById(id)
                .filter(BusinessRules::isSupplierPublic)
                .orElseThrow(() -> ApiException.notFound("Fournisseur introuvable."));
        Map<String, Category> categories = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getSlug, c -> c));
        List<Product> products = productRepository.findBySupplierId(id);
        Map<String, Object> view = toPublicSupplier(supplier, products, categories);
        view.put("products", products.stream()
                .filter(p -> BusinessRules.isProductPublic(p, supplier))
                .map(p -> toPublicProduct(p, supplier, categories.get(p.getCategory())))
                .toList());
        return view;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getCatalogueSnapshot() {
        List<Map<String, Object>> products = listProducts(null, null, null, null, null, null, null, null);
        List<Map<String, Object>> categories = listCategories(false);
        List<Map<String, Object>> families = listCategories(true);
        List<Map<String, Object>> suppliers = listSuppliers();
        List<String> brands = products.stream()
                .map(p -> String.valueOf(p.get("brand")))
                .filter(b -> !b.isBlank())
                .distinct().sorted().toList();
        List<String> regions = suppliers.stream()
                .map(s -> String.valueOf(s.get("region")))
                .filter(r -> !r.isBlank())
                .distinct().sorted().toList();
        List<String> cities = suppliers.stream()
                .map(s -> String.valueOf(s.get("city")))
                .filter(c -> !c.isBlank())
                .distinct().sorted().toList();
        Map<String, List<String>> citiesByRegion = new TreeMap<>();
        suppliers.forEach(s -> {
            String region = String.valueOf(s.get("region"));
            String city = String.valueOf(s.get("city"));
            if (!region.isBlank() && !city.isBlank()) {
                citiesByRegion.computeIfAbsent(region, k -> new java.util.ArrayList<>());
                if (!citiesByRegion.get(region).contains(city)) {
                    citiesByRegion.get(region).add(city);
                    citiesByRegion.get(region).sort(String::compareToIgnoreCase);
                }
            }
        });
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("catalogueProducts", products);
        result.put("featuredProducts", products.stream().filter(p -> Boolean.TRUE.equals(p.get("featured"))).toList());
        result.put("categoriesWithCounts", categories);
        result.put("categoryFamilies", families);
        result.put("popularCategories", ReferenceData.POPULAR_CATEGORY_SLUGS.stream()
                .map(slug -> categories.stream().filter(c -> slug.equals(c.get("slug"))).findFirst().orElse(null))
                .filter(java.util.Objects::nonNull)
                .toList());
        result.put("suppliersWithCounts", suppliers);
        result.put("recommendedSuppliers", suppliers.stream().filter(s -> Boolean.TRUE.equals(s.get("recommended"))).toList());
        result.put("brands", brands);
        result.put("regions", regions);
        result.put("cities", cities);
        result.put("citiesByRegion", citiesByRegion);
        return result;
    }

    private Map<String, Object> toPublicProduct(Product p, Supplier s, Category c) {
        Map<String, Object> map = mapper.toProductBase(p);
        map.put("categoryName", c == null ? "" : c.getName());
        map.put("supplier", Map.of(
                "id", s.getId(),
                "name", s.getName(),
                "city", s.getCity(),
                "region", s.getRegion() == null ? "" : s.getRegion(),
                "verified", s.isVerified()));
        return map;
    }

    private Map<String, Object> toPublicSupplier(Supplier s, List<Product> allProducts, Map<String, Category> categories) {
        List<Product> own = allProducts.stream()
                .filter(p -> s.getId().equals(p.getSupplierId()) && BusinessRules.isProductPublic(p, s))
                .toList();
        List<String> catNames = own.stream()
                .map(p -> categories.get(p.getCategory()))
                .filter(java.util.Objects::nonNull)
                .map(Category::getName)
                .distinct()
                .toList();
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", s.getId());
        map.put("name", s.getName());
        map.put("city", s.getCity());
        map.put("region", s.getRegion() == null ? "" : s.getRegion());
        map.put("verified", s.isVerified());
        map.put("recommended", s.isRecommended());
        map.put("rating", s.getRating());
        map.put("reviewCount", s.getReviewCount());
        map.put("since", s.getSince());
        map.put("responseTime", s.getResponseTime() == null ? "< 24 h" : s.getResponseTime());
        map.put("logoColor", s.getLogoColor() == null ? "primary" : s.getLogoColor());
        map.put("description", s.getDescription() == null ? "" : s.getDescription());
        map.put("productCount", own.size());
        map.put("categoryNames", catNames);
        return map;
    }
}
