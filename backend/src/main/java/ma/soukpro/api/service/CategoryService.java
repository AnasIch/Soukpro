package ma.soukpro.api.service;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import ma.soukpro.api.entity.Category;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.CategoryRepository;
import ma.soukpro.api.repository.ProductRepository;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.security.CurrentUserService;
import ma.soukpro.api.util.ReferenceData;
import ma.soukpro.api.util.TextUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoryService {

    private final CurrentUserService currentUserService;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final DtoMapper mapper;

    public CategoryService(CurrentUserService currentUserService, CategoryRepository categoryRepository,
                           ProductRepository productRepository, SupplierRepository supplierRepository,
                           DtoMapper mapper) {
        this.currentUserService = currentUserService;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.supplierRepository = supplierRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listForAdmin() {
        currentUserService.requireAdmin();
        List<Product> allProducts = productRepository.findAll();
        Map<String, Supplier> supplierById = supplierRepository.findAll().stream()
                .collect(Collectors.toMap(Supplier::getId, s -> s));
        return categoryRepository.findAll().stream()
                .map(c -> withStats(c, allProducts, supplierById))
                .sorted(Comparator.comparing(m -> String.valueOf(m.get("name")), String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listOptionsForSupplier() {
        currentUserService.requireSupplier();
        return categoryRepository.findAll().stream()
                .sorted(Comparator.comparing(Category::getName, String.CASE_INSENSITIVE_ORDER))
                .map(c -> Map.<String, Object>of("value", c.getId(), "label", c.getName()))
                .toList();
    }

    @Transactional
    public Map<String, Object> create(String nameRaw, String descriptionRaw, String groupe) {
        currentUserService.requireAdmin();
        List<Category> existing = categoryRepository.findAll();
        String name = validateName(nameRaw, existing, null);
        validateGroup(groupe);
        String description = cleanDescription(descriptionRaw);
        String id = TextUtils.uniqueSlug(name, existing.stream().map(Category::getId).toList());
        Category category = new Category(id, id, name, description, shorten(description), groupe, Instant.now());
        categoryRepository.save(category);
        return withStats(category, productRepository.findAll(), supplierMap());
    }

    @Transactional
    public Map<String, Object> update(String id, String nameRaw, String descriptionRaw, String groupe) {
        currentUserService.requireAdmin();
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Catégorie introuvable."));
        List<Category> existing = categoryRepository.findAll();
        String name = validateName(nameRaw, existing, id);
        validateGroup(groupe);
        String description = cleanDescription(descriptionRaw);
        category.setName(name);
        category.setDescription(description);
        category.setShortDescription(shorten(description));
        category.setGroupe(groupe);
        category.setUpdatedAt(Instant.now());
        categoryRepository.save(category);
        return withStats(category, productRepository.findAll(), supplierMap());
    }

    @Transactional
    public void delete(String id) {
        currentUserService.requireAdmin();
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Catégorie introuvable."));
        long count = productRepository.countByCategory(id);
        if (count > 0) {
            throw ApiException.conflict("category_has_products",
                    "« " + category.getName() + " » contient " + count + " produit" + (count > 1 ? "s" : "")
                            + " : impossible de la supprimer.");
        }
        categoryRepository.delete(category);
    }

    private String validateName(String raw, List<Category> existing, String ignoreId) {
        String trimmed = TextUtils.collapseOrdinarySpaces(raw);
        if (trimmed.length() < 2) {
            throw ApiException.validation("Le nom doit contenir au moins 2 caractères.");
        }
        if (trimmed.length() > 60) {
            throw ApiException.validation("Le nom ne doit pas dépasser 60 caractères.");
        }
        if (BusinessRules.categoryNameTaken(trimmed, existing, ignoreId)) {
            throw ApiException.conflict("duplicate_name", "Une catégorie porte déjà ce nom.");
        }
        return trimmed;
    }

    private void validateGroup(String groupe) {
        if (groupe == null || ReferenceData.findGroup(groupe) == null) {
            throw ApiException.validation("Choisissez une famille.");
        }
    }

    private String cleanDescription(String raw) {
        String description = raw == null ? "" : raw.trim();
        if (description.length() > 300) {
            throw ApiException.validation("La description ne doit pas dépasser 300 caractères.");
        }
        return description;
    }

    private String shorten(String description) {
        return description.length() > 70 ? description.substring(0, 69).trim() + "…" : description;
    }

    private Map<String, Supplier> supplierMap() {
        return supplierRepository.findAll().stream().collect(Collectors.toMap(Supplier::getId, s -> s));
    }

    private Map<String, Object> withStats(Category category, List<Product> allProducts, Map<String, Supplier> suppliers) {
        List<Product> inCategory = allProducts.stream().filter(p -> category.getId().equals(p.getCategory())).toList();
        long publicCount = inCategory.stream()
                .filter(p -> BusinessRules.isProductPublic(p, suppliers.get(p.getSupplierId())))
                .count();
        Map<String, Object> map = mapper.toCategoryBase(category);
        map.put("productCount", inCategory.size());
        map.put("publicProductCount", publicCount);
        return map;
    }
}
