package ma.soukpro.api.controller;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import ma.soukpro.api.service.PublicCatalogueService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class PublicCatalogueController {

    private final PublicCatalogueService catalogueService;

    public PublicCatalogueController(PublicCatalogueService catalogueService) {
        this.catalogueService = catalogueService;
    }

    @GetMapping("/catalogue")
    public Map<String, Object> catalogue() {
        return catalogueService.getCatalogueSnapshot();
    }

    @GetMapping("/categories")
    public List<Map<String, Object>> categories(@RequestParam(defaultValue = "false") boolean grouped) {
        return catalogueService.listCategories(grouped);
    }

    @GetMapping("/products")
    public List<Map<String, Object>> products(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String sort) {
        return catalogueService.listProducts(q, category, city, region, brand, minPrice, maxPrice, sort);
    }

    @GetMapping("/products/{id}")
    public Map<String, Object> product(@PathVariable String id) {
        return catalogueService.getProduct(id);
    }

    @GetMapping("/suppliers")
    public List<Map<String, Object>> suppliers() {
        return catalogueService.listSuppliers();
    }

    @GetMapping("/suppliers/{id}")
    public Map<String, Object> supplier(@PathVariable String id) {
        return catalogueService.getSupplier(id);
    }
}
