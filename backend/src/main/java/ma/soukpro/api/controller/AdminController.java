package ma.soukpro.api.controller;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.service.CategoryService;
import ma.soukpro.api.service.OrderService;
import ma.soukpro.api.service.ProductService;
import ma.soukpro.api.service.StatisticsService;
import ma.soukpro.api.service.SupplierManagementService;
import ma.soukpro.api.service.UserManagementService;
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
@RequestMapping("/api/admin")
public class AdminController {

    private final UserManagementService userService;
    private final SupplierManagementService supplierService;
    private final CategoryService categoryService;
    private final ProductService productService;
    private final OrderService orderService;
    private final StatisticsService statisticsService;

    public AdminController(UserManagementService userService, SupplierManagementService supplierService,
                           CategoryService categoryService, ProductService productService,
                           OrderService orderService, StatisticsService statisticsService) {
        this.userService = userService;
        this.supplierService = supplierService;
        this.categoryService = categoryService;
        this.productService = productService;
        this.orderService = orderService;
        this.statisticsService = statisticsService;
    }

    // ── Users ────────────────────────────────────────────────────────────

    @GetMapping("/users")
    public List<Map<String, Object>> listUsers() {
        return userService.listForAdmin();
    }

    @GetMapping("/users/{id}")
    public Map<String, Object> getUser(@PathVariable String id) {
        return userService.getForAdmin(id);
    }

    @PatchMapping("/users/{id}/suspend")
    public Map<String, Object> suspendUser(@PathVariable String id) {
        return userService.suspend(id);
    }

    @PatchMapping("/users/{id}/reactivate")
    public Map<String, Object> reactivateUser(@PathVariable String id) {
        return userService.reactivate(id);
    }

    @DeleteMapping("/users/{id}")
    public Map<String, Object> deleteUser(@PathVariable String id) {
        return userService.delete(id);
    }

    // ── Suppliers ────────────────────────────────────────────────────────

    @GetMapping("/suppliers")
    public List<Map<String, Object>> listSuppliers() {
        return supplierService.listForAdmin();
    }

    @GetMapping("/suppliers/pending")
    public List<Map<String, Object>> listPendingSuppliers() {
        return supplierService.listForAdmin().stream()
                .filter(s -> SupplierStatus.PENDING.name().equals(s.get("status")))
                .toList();
    }

    @GetMapping("/suppliers/pending/count")
    public long countPendingSuppliers() {
        return supplierService.countPending();
    }

    @GetMapping("/suppliers/{id}")
    public Map<String, Object> getSupplier(@PathVariable String id) {
        return supplierService.getForAdmin(id);
    }

    @PatchMapping("/suppliers/{id}/approve")
    public Map<String, Object> approveSupplier(@PathVariable String id) {
        return supplierService.decide(id, "approve", null);
    }

    @PatchMapping("/suppliers/{id}/reject")
    public Map<String, Object> rejectSupplier(@PathVariable String id, @RequestBody Map<String, Object> body) {
        String reason = body.get("reason") == null ? null : String.valueOf(body.get("reason"));
        return supplierService.decide(id, "reject", reason);
    }

    @PatchMapping("/suppliers/{id}/suspend")
    public Map<String, Object> suspendSupplier(@PathVariable String id) {
        return supplierService.decide(id, "suspend", null);
    }

    @PatchMapping("/suppliers/{id}/reactivate")
    public Map<String, Object> reactivateSupplier(@PathVariable String id) {
        return supplierService.decide(id, "reactivate", null);
    }

    // ── Categories ───────────────────────────────────────────────────────

    @GetMapping("/categories")
    public List<Map<String, Object>> listCategories() {
        return categoryService.listForAdmin();
    }

    @PostMapping("/categories")
    public ResponseEntity<Map<String, Object>> createCategory(@RequestBody Map<String, Object> body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.create(
                str(body.get("name")), str(body.get("description")), str(body.get("groupe"))));
    }

    @PutMapping("/categories/{id}")
    public Map<String, Object> updateCategory(@PathVariable String id, @RequestBody Map<String, Object> body) {
        return categoryService.update(id, str(body.get("name")), str(body.get("description")), str(body.get("groupe")));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable String id) {
        categoryService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // ── Products moderation ──────────────────────────────────────────────

    @GetMapping("/products")
    public List<Map<String, Object>> listProducts() {
        return productService.listForAdmin();
    }

    @GetMapping("/products/pending/count")
    public long countPendingProducts() {
        return productService.countPending();
    }

    @GetMapping("/products/{id}")
    public Map<String, Object> getProduct(@PathVariable String id) {
        return productService.getForAdmin(id);
    }

    @PatchMapping("/products/{id}/approve")
    public Map<String, Object> approveProduct(@PathVariable String id) {
        return productService.decide(id, "approve", null);
    }

    @PatchMapping("/products/{id}/reject")
    public Map<String, Object> rejectProduct(@PathVariable String id, @RequestBody Map<String, Object> body) {
        String reason = body.get("reason") == null ? null : String.valueOf(body.get("reason"));
        return productService.decide(id, "reject", reason);
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable String id) {
        productService.deleteAsAdmin(id);
        return ResponseEntity.noContent().build();
    }

    // ── Orders (read-only) ───────────────────────────────────────────────

    @GetMapping("/orders")
    public List<Map<String, Object>> listOrders() {
        return orderService.listAdminOrders();
    }

    @GetMapping("/orders/{id}")
    public Map<String, Object> getOrder(@PathVariable String id) {
        return orderService.getAdminOrder(id);
    }

    // ── Statistics ───────────────────────────────────────────────────────

    @GetMapping("/stats/dashboard")
    public Map<String, Object> dashboard() {
        return statisticsService.adminDashboard();
    }

    @GetMapping("/stats")
    public Map<String, Object> statistics(@RequestParam Instant from, @RequestParam Instant to) {
        return statisticsService.adminStatistics(from, to);
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw);
    }
}
