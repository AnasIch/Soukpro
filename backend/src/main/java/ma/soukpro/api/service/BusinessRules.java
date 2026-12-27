package ma.soukpro.api.service;

import java.util.List;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.AccountStatus;
import ma.soukpro.api.enums.OrderStatus;
import ma.soukpro.api.enums.ProductStatus;
import ma.soukpro.api.enums.Role;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.util.TextUtils;

/**
 * Pure business rules mirroring frontend/src/services/rules.js and Cahier des Charges RG01–RG15.
 */
public final class BusinessRules {

    public static final List<OrderStatus> PENDING_STATUSES = List.of(OrderStatus.PENDING);
    public static final List<OrderStatus> IN_PROGRESS_STATUSES = List.of(
            OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.SHIPPED);
    public static final List<OrderStatus> DELIVERED_STATUSES = List.of(OrderStatus.DELIVERED);
    public static final List<OrderStatus> CLOSED_STATUSES = List.of(OrderStatus.REFUSED, OrderStatus.CANCELLED);
    public static final List<OrderStatus> OPEN_STATUSES = List.of(
            OrderStatus.PENDING, OrderStatus.ACCEPTED, OrderStatus.PREPARING, OrderStatus.SHIPPED);

    private BusinessRules() {}

    public static boolean isSupplierPublic(Supplier supplier) {
        return supplier != null && supplier.getStatus() == SupplierStatus.APPROVED;
    }

    public static boolean isProductPublic(Product product, Supplier supplier) {
        return product != null && product.getStatus() == ProductStatus.PUBLISHED && isSupplierPublic(supplier);
    }

    public static AccountStatus effectiveAccountStatus(User user, Supplier supplier) {
        if (user.getRole() != Role.SUPPLIER) return user.getStatus();
        return (supplier != null && supplier.getStatus() == SupplierStatus.SUSPENDED)
                ? AccountStatus.SUSPENDED : AccountStatus.ACTIVE;
    }

    public static SupplierStatus nextSupplierStatus(SupplierStatus current, String action, String reason) {
        boolean allowed = switch (action) {
            case "approve", "reject" -> current == SupplierStatus.PENDING;
            case "suspend" -> current == SupplierStatus.APPROVED;
            case "reactivate" -> current == SupplierStatus.SUSPENDED;
            default -> false;
        };
        if (!allowed) {
            throw ApiException.conflict("invalid_transition",
                    "Cette action n’est pas possible pour le statut actuel du fournisseur.");
        }
        if ("reject".equals(action) && (reason == null || reason.trim().isEmpty())) {
            throw ApiException.validation("Indiquez le motif du rejet.");
        }
        return switch (action) {
            case "approve", "reactivate" -> SupplierStatus.APPROVED;
            case "reject" -> SupplierStatus.REJECTED;
            case "suspend" -> SupplierStatus.SUSPENDED;
            default -> throw new IllegalStateException();
        };
    }

    public static ProductStatus nextProductStatus(ProductStatus current, String action, String reason) {
        boolean allowed = current == ProductStatus.PENDING && ("approve".equals(action) || "reject".equals(action));
        if (!allowed) {
            throw ApiException.conflict("invalid_transition", "Ce produit a déjà été traité.");
        }
        if ("reject".equals(action) && (reason == null || reason.trim().isEmpty())) {
            throw ApiException.validation("Indiquez le motif du refus.");
        }
        return "approve".equals(action) ? ProductStatus.PUBLISHED : ProductStatus.REJECTED;
    }

    public static List<String> orderActionsFor(OrderStatus status) {
        return switch (status) {
            case PENDING -> List.of("accept", "refuse");
            case ACCEPTED -> List.of("prepare", "cancel");
            case PREPARING -> List.of("ship", "cancel");
            case SHIPPED -> List.of("deliver");
            default -> List.of();
        };
    }

    public static boolean orderActionNeedsReason(String action) {
        return "refuse".equals(action) || "cancel".equals(action);
    }

    public static OrderStatus nextOrderStatus(OrderStatus current, String action, String reason) {
        if (action == null || !orderActionsFor(current).contains(action)) {
            throw ApiException.conflict("invalid_transition",
                    "Cette commande a changé de statut entre-temps. Rechargez la page.");
        }
        if (orderActionNeedsReason(action) && (reason == null || reason.trim().length() < 5)) {
            throw ApiException.validation("Indiquez le motif au commerçant (5 caractères minimum).");
        }
        return switch (action) {
            case "accept" -> OrderStatus.ACCEPTED;
            case "refuse" -> OrderStatus.REFUSED;
            case "prepare" -> OrderStatus.PREPARING;
            case "ship" -> OrderStatus.SHIPPED;
            case "deliver" -> OrderStatus.DELIVERED;
            case "cancel" -> OrderStatus.CANCELLED;
            default -> throw new IllegalStateException();
        };
    }

    public static boolean canMerchantCancel(OrderStatus status) {
        return status == OrderStatus.PENDING;
    }

    public static String suspensionBlockReason(User actor, User target) {
        if (actor == null || actor.getRole() != Role.ADMIN) {
            return "Seul un administrateur peut suspendre un compte.";
        }
        if (actor.getId().equals(target.getId())) {
            return "Vous ne pouvez pas suspendre votre propre compte.";
        }
        if (target.getRole() == Role.ADMIN) {
            return "Un administrateur ne peut pas être suspendu.";
        }
        return "";
    }

    public static String deletionBlockReason(User actor, User target) {
        if (actor == null || actor.getRole() != Role.ADMIN) {
            return "Seul un administrateur peut supprimer un compte.";
        }
        if (actor.getId().equals(target.getId())) {
            return "Vous ne pouvez pas supprimer votre propre compte.";
        }
        if (target.getRole() == Role.ADMIN) {
            return "Un administrateur ne peut pas être supprimé.";
        }
        return "";
    }

    public static boolean categoryNameTaken(String candidate, List<ma.soukpro.api.entity.Category> categories, String ignoreId) {
        String key = TextUtils.normalizeName(candidate);
        return categories.stream()
                .anyMatch(c -> !c.getId().equals(ignoreId) && TextUtils.normalizeName(c.getName()).equals(key));
    }

    public static boolean needsProductReview(Product before, String name, String category, String brand,
                                             String unit, String description, String photo, String alt) {
        return !eq(before.getName(), name)
                || !eq(before.getCategory(), category)
                || !eq(before.getBrand(), brand)
                || !eq(before.getUnit(), unit)
                || !eq(before.getDescription(), description)
                || !eq(before.getPhoto(), photo)
                || !eq(before.getAlt(), alt);
    }

    private static boolean eq(String a, String b) {
        return (a == null ? "" : a).equals(b == null ? "" : b);
    }
}
