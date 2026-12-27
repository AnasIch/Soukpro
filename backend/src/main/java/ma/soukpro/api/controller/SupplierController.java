package ma.soukpro.api.controller;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import ma.soukpro.api.service.CategoryService;
import ma.soukpro.api.service.OrderService;
import ma.soukpro.api.service.ProductService;
import ma.soukpro.api.service.StatisticsService;
import ma.soukpro.api.service.SupplierManagementService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/supplier")
public class SupplierController {

    private final SupplierManagementService supplierService;
    private final CategoryService categoryService;
    private final ProductService productService;
    private final OrderService orderService;
    private final StatisticsService statisticsService;

    public SupplierController(SupplierManagementService supplierService, CategoryService categoryService,
                              ProductService productService, OrderService orderService,
                              StatisticsService statisticsService) {
        this.supplierService = supplierService;
        this.categoryService = categoryService;
        this.productService = productService;
        this.orderService = orderService;
        this.statisticsService = statisticsService;
    }

    // ── Company ──────────────────────────────────────────────────────────

    @GetMapping("/company")
    public Map<String, Object> getMyCompany() {
        return supplierService.getMyCompany();
    }

    @PutMapping("/company")
    public Map<String, Object> updateMyCompany(@RequestBody Map<String, Object> body) {
        return supplierService.updateMyCompany(body);
    }

    // ── Categories ───────────────────────────────────────────────────────

    @GetMapping("/categories")
    public List<Map<String, Object>> categoryOptions() {
        return categoryService.listOptionsForSupplier();
    }

    // ── Products ─────────────────────────────────────────────────────────

    @GetMapping("/products")
    public List<Map<String, Object>> listMyProducts() {
        return productService.listMine();
    }

    @GetMapping("/products/{id}")
    public Map<String, Object> getMyProduct(@PathVariable String id) {
        return productService.getMine(id);
    }

    @PostMapping("/products")
    public ResponseEntity<Map<String, Object>> createMyProduct(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productService.createMine(body));
    }

    @PutMapping("/products/{id}")
    public Map<String, Object> updateMyProduct(@PathVariable String id, @RequestBody Map<String, Object> body) {
        return productService.updateMine(id, body);
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteMyProduct(@PathVariable String id) {
        productService.deleteMine(id);
        return ResponseEntity.noContent().build();
    }

    // ── Orders ───────────────────────────────────────────────────────────

    @GetMapping("/orders")
    public List<Map<String, Object>> listMyOrders() {
        return orderService.listSupplierOrders();
    }

    @GetMapping("/orders/pending/count")
    public long pendingOrdersCount() {
        return orderService.countSupplierPendingOrders();
    }

    @GetMapping("/orders/{id}")
    public Map<String, Object> getMyOrder(@PathVariable String id) {
        return orderService.getSupplierOrder(id);
    }

    @PatchMapping("/orders/{id}/status")
    public Map<String, Object> updateOrderStatus(@PathVariable String id, @RequestBody Map<String, Object> body) {
        String action = body.get("action") == null ? "" : String.valueOf(body.get("action")).trim();
        String reason = body.get("reason") == null ? null : String.valueOf(body.get("reason"));
        return orderService.updateSupplierOrderStatus(id, action, reason);
    }

    // ── Statistics ───────────────────────────────────────────────────────

    @GetMapping("/stats/dashboard")
    public Map<String, Object> dashboard() {
        return statisticsService.supplierDashboard();
    }

    @GetMapping("/stats")
    public Map<String, Object> statistics(@RequestParam Instant from, @RequestParam Instant to) {
        return statisticsService.supplierStatistics(from, to);
    }
}
