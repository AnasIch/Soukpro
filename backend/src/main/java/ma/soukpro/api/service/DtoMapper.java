package ma.soukpro.api.service;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.soukpro.api.entity.Category;
import ma.soukpro.api.entity.DeliveryInfo;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.entity.OrderItem;
import ma.soukpro.api.entity.PriceRange;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.StatusHistoryEntry;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.util.PriceUtils;
import ma.soukpro.api.util.ReferenceData;
import ma.soukpro.api.util.TextUtils;
import org.springframework.stereotype.Component;

/** Serializes entities into the exact JSON shapes expected by the React frontend services. */
@Component
public class DtoMapper {

    public List<Map<String, Object>> toHistory(List<StatusHistoryEntry> entries) {
        if (entries == null) return List.of();
        return entries.stream().map(entry -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("status", entry.getStatus());
            m.put("at", entry.getAt().toString());
            if (entry.getReason() != null && !entry.getReason().isBlank()) m.put("reason", entry.getReason());
            if (entry.getBy() != null && !entry.getBy().isBlank()) m.put("by", entry.getBy());
            return m;
        }).toList();
    }

    public Map<String, Object> toDelivery(DeliveryInfo delivery) {
        if (delivery == null) return null;
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("address", delivery.getAddress());
        m.put("city", delivery.getCity());
        m.put("phone", delivery.getPhone());
        return m;
    }

    public Map<String, Object> toPublicUser(User user, Supplier supplier) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", user.getId());
        m.put("role", user.getRole().getValue());
        m.put("name", user.getName());
        if (user.getUsername() != null) m.put("username", user.getUsername());
        m.put("email", user.getEmail());
        m.put("phone", user.getPhone() == null ? "" : user.getPhone());
        m.put("city", user.getCity() == null ? "" : user.getCity());
        if (user.getBusinessName() != null) m.put("businessName", user.getBusinessName());
        if (user.getBusinessType() != null) m.put("businessType", user.getBusinessType());
        if (user.getSupplierId() != null) m.put("supplierId", user.getSupplierId());
        if (user.getDelivery() != null && user.getDelivery().getAddress() != null) {
            m.put("delivery", toDelivery(user.getDelivery()));
        }
        m.put("status", BusinessRules.effectiveAccountStatus(user, supplier).name());
        if (supplier != null) {
            m.put("supplierStatus", supplier.getStatus().name());
        }
        m.put("createdAt", user.getCreatedAt().toString());
        m.put("history", toHistory(user.getHistory()));
        return m;
    }

    public Map<String, Object> toSupplierBase(Supplier supplier) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", supplier.getId());
        m.put("name", supplier.getName());
        m.put("contactName", supplier.getContactName());
        m.put("email", supplier.getEmail());
        m.put("phone", supplier.getPhone());
        m.put("address", supplier.getAddress() == null ? "" : supplier.getAddress());
        m.put("city", supplier.getCity());
        m.put("region", supplier.getRegion() == null ? "" : supplier.getRegion());
        m.put("description", supplier.getDescription() == null ? "" : supplier.getDescription());
        m.put("businessCategory", supplier.getBusinessCategory() == null ? "" : supplier.getBusinessCategory());
        m.put("since", supplier.getSince());
        m.put("responseTime", supplier.getResponseTime() == null ? "< 24 h" : supplier.getResponseTime());
        m.put("logoColor", supplier.getLogoColor() == null ? "primary" : supplier.getLogoColor());
        m.put("verified", supplier.isVerified());
        m.put("recommended", supplier.isRecommended());
        m.put("rating", supplier.getRating());
        m.put("reviewCount", supplier.getReviewCount());
        m.put("status", supplier.getStatus().name());
        m.put("rejectionReason", supplier.getRejectionReason());
        m.put("createdAt", supplier.getCreatedAt().toString());
        m.put("history", toHistory(supplier.getHistory()));
        return m;
    }

    public List<Map<String, Object>> toPriceTiers(Product product) {
        List<PriceRange> ranges = product.getPriceRanges();
        if (ranges == null || ranges.isEmpty()) {
            BigDecimal base = PriceUtils.round2(product.getPrice());
            int min = product.getMinQuantity();
            return List.of(
                    tierMap(min, base),
                    tierMap(min * 3, PriceUtils.roundHalfMad(base.multiply(new BigDecimal("0.96")))),
                    tierMap(min * 10, PriceUtils.roundHalfMad(base.multiply(new BigDecimal("0.92")))));
        }
        return ranges.stream()
                .sorted(Comparator.comparingInt(PriceRange::getMinQuantity))
                .map(r -> {
                    Map<String, Object> m = tierMap(r.getMinQuantity(), r.getUnitPrice());
                    if (r.getMaxQuantity() != null) m.put("to", r.getMaxQuantity());
                    return m;
                })
                .toList();
    }

    private Map<String, Object> tierMap(int from, BigDecimal price) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("from", from);
        m.put("price", PriceUtils.round2Double(price));
        return m;
    }

    public Map<String, Object> toProductBase(Product product) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", product.getId());
        m.put("supplierId", product.getSupplierId());
        m.put("category", product.getCategory());
        m.put("name", product.getName());
        m.put("brand", product.getBrand() == null ? "" : product.getBrand());
        m.put("description", product.getDescription() == null ? "" : product.getDescription());
        m.put("price", PriceUtils.round2Double(product.getPrice()));
        m.put("unit", product.getUnit());
        m.put("unitPlural", product.getUnitPlural() != null ? product.getUnitPlural() : TextUtils.pluralUnit(product.getUnit()));
        m.put("minQuantity", product.getMinQuantity());
        m.put("stock", product.getStock().getValue());
        if (product.getStockQuantity() != null) m.put("stockQuantity", product.getStockQuantity());
        m.put("photo", product.getPhoto() == null ? "" : product.getPhoto());
        m.put("alt", product.getAlt() == null ? product.getName() : product.getAlt());
        m.put("rating", product.getRating());
        m.put("reviewCount", product.getReviewCount());
        m.put("sales", product.getSales());
        m.put("featured", product.isFeatured());
        m.put("status", product.getStatus().name());
        m.put("rejectionReason", product.getRejectionReason());
        m.put("createdAt", product.getCreatedAt().toString());
        if (product.getUpdatedAt() != null) m.put("updatedAt", product.getUpdatedAt().toString());
        m.put("history", toHistory(product.getHistory()));
        m.put("priceTiers", toPriceTiers(product));
        return m;
    }

    public Map<String, Object> toCategoryBase(Category category) {
        var group = ReferenceData.findGroup(category.getGroupe());
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", category.getId());
        m.put("slug", category.getSlug());
        m.put("name", category.getName());
        m.put("description", category.getDescription() == null ? "" : category.getDescription());
        m.put("shortDescription", category.getShortDescription() == null ? "" : category.getShortDescription());
        m.put("groupe", category.getGroupe());
        m.put("groupeLabel", group == null ? "" : group.label());
        m.put("createdAt", category.getCreatedAt().toString());
        if (category.getUpdatedAt() != null) m.put("updatedAt", category.getUpdatedAt().toString());
        return m;
    }

    public Map<String, Object> toOrderBase(Order order) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", order.getId());
        m.put("merchantId", order.getMerchantId());
        m.put("supplierId", order.getSupplierId());
        m.put("city", order.getCity());
        if (order.getDelivery() != null) m.put("delivery", toDelivery(order.getDelivery()));
        m.put("payment", order.getPayment().name());
        m.put("note", order.getNote() == null ? "" : order.getNote());
        m.put("lines", order.getLines().stream().map(this::toOrderLine).toList());
        m.put("lineCount", order.getLines().size());
        m.put("total", PriceUtils.round2Double(order.getTotal()));
        m.put("status", order.getStatus().name());
        if (order.getCancelledBy() != null) m.put("cancelledBy", order.getCancelledBy());
        if (order.getDeletedMerchantName() != null) {
            m.put("deletedMerchant", Map.of(
                    "name", order.getDeletedMerchantName(),
                    "businessName", order.getDeletedMerchantBusinessName() == null ? "" : order.getDeletedMerchantBusinessName()));
        }
        if (order.getDeletedSupplierName() != null) {
            m.put("deletedSupplier", Map.of(
                    "name", order.getDeletedSupplierName(),
                    "city", order.getDeletedSupplierCity() == null ? "" : order.getDeletedSupplierCity()));
        }
        m.put("createdAt", order.getCreatedAt().toString());
        m.put("history", toHistory(order.getHistory()));
        return m;
    }

    public Map<String, Object> toOrderLine(OrderItem item) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("productId", item.getProductId());
        m.put("productName", item.getProductName());
        m.put("unit", item.getUnit());
        m.put("quantity", item.getQuantity());
        m.put("unitPrice", PriceUtils.round2Double(item.getUnitPrice()));
        m.put("lineTotal", PriceUtils.round2Double(item.getLineTotal()));
        return m;
    }
}
