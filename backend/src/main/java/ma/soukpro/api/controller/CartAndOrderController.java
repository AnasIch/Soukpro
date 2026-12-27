package ma.soukpro.api.controller;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.service.OrderService;
import ma.soukpro.api.service.OrderService.CartLineRequest;
import ma.soukpro.api.service.StatisticsService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CartAndOrderController {

    private final OrderService orderService;
    private final StatisticsService statisticsService;

    public CartAndOrderController(OrderService orderService, StatisticsService statisticsService) {
        this.orderService = orderService;
        this.statisticsService = statisticsService;
    }

    // ── Cart (preview open to visitors + persistent merchant cart) ───────

    @PostMapping("/cart/preview")
    public Map<String, Object> previewCart(@RequestBody Map<String, Object> body) {
        return orderService.previewCart(parseItems(body.get("items")));
    }

    @GetMapping("/cart")
    public Map<String, Object> getCart() {
        return orderService.getMyCart();
    }

    @PostMapping("/cart/items")
    public ResponseEntity<Map<String, Object>> addCartItem(@RequestBody Map<String, Object> body) {
        String productId = str(body.get("productId"));
        int quantity = parseInt(body.get("quantity"));
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.addCartItem(productId, quantity));
    }

    @PatchMapping("/cart/items/{productId}")
    public Map<String, Object> updateCartItem(@PathVariable String productId, @RequestBody Map<String, Object> body) {
        return orderService.updateCartItem(productId, parseInt(body.get("quantity")));
    }

    @DeleteMapping("/cart/items/{productId}")
    public Map<String, Object> removeCartItem(@PathVariable String productId) {
        return orderService.removeCartItem(productId);
    }

    @DeleteMapping("/cart")
    public ResponseEntity<Void> clearCart() {
        orderService.clearMyCart();
        return ResponseEntity.noContent().build();
    }

    // ── Checkout (both frontend /api/orders and CDC /api/orders/checkout) ─

    @PostMapping({"/orders", "/orders/checkout"})
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, Object>> placeOrder(@RequestBody Map<String, Object> body) {
        List<CartLineRequest> items = parseItems(body.get("items"));
        Map<String, Object> delivery = body.get("delivery") instanceof Map<?, ?> map
                ? (Map<String, Object>) map
                : Map.of();
        boolean saveDelivery = Boolean.TRUE.equals(body.get("saveDelivery"));
        Map<String, Object> result = orderService.placeOrder(
                items,
                str(delivery.get("address")),
                str(delivery.get("city")),
                str(delivery.get("phone")),
                str(body.get("payment")),
                str(body.get("note")),
                saveDelivery);
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    // ── Merchant space ───────────────────────────────────────────────────

    @GetMapping("/merchant/dashboard")
    public Map<String, Object> dashboard() {
        return statisticsService.merchantDashboard();
    }

    @GetMapping({"/merchant/orders", "/client/orders"})
    public List<Map<String, Object>> listMyOrders() {
        return orderService.listMerchantOrders();
    }

    @GetMapping("/merchant/orders/open/count")
    public long openOrdersCount() {
        return orderService.countMerchantOpenOrders();
    }

    @GetMapping("/merchant/orders/{id}")
    public Map<String, Object> getMyOrder(@PathVariable String id) {
        return orderService.getMerchantOrder(id);
    }

    @PostMapping("/merchant/orders/{id}/cancel")
    public Map<String, Object> cancelMyOrder(@PathVariable String id,
                                             @RequestBody(required = false) Map<String, Object> body) {
        String reason = body == null ? null : str(body.get("reason"));
        return orderService.cancelMerchantOrder(id, reason);
    }

    @GetMapping("/merchant/orders/{id}/reorder")
    public Map<String, Object> reorder(@PathVariable String id) {
        return orderService.getReorderItems(id);
    }

    // ── Helpers ──────────────────────────────────────────────────────────

    private List<CartLineRequest> parseItems(Object raw) {
        List<CartLineRequest> result = new ArrayList<>();
        if (raw == null) return result;
        if (raw instanceof List<?> list) {
            for (Object entry : list) {
                if (entry instanceof Map<?, ?> map) {
                    result.add(new CartLineRequest(str(map.get("productId")), parseInt(map.get("quantity"))));
                }
            }
        } else if (raw instanceof Map<?, ?> map) {
            map.forEach((k, v) -> result.add(new CartLineRequest(String.valueOf(k), parseInt(v))));
        }
        return result;
    }

    private int parseInt(Object raw) {
        if (raw == null) throw ApiException.validation("Quantité invalide.");
        try {
            double d = Double.parseDouble(String.valueOf(raw).trim());
            if (d != Math.floor(d)) throw new NumberFormatException();
            return (int) d;
        } catch (NumberFormatException ex) {
            throw ApiException.validation("Quantité invalide.");
        }
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw);
    }
}
