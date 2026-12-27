package ma.soukpro.api.security;

import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.AccountStatus;
import ma.soukpro.api.enums.Role;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

/**
 * Resolves the signed-in user directly from the database on every request so
 * role changes, suspensions, or deletions take effect immediately (matching
 * frontend/src/services/mock/mutations.js).
 */
@Service
public class CurrentUserService {

    public record SupplierContext(User account, Supplier supplier) {}

    public record ParticipantContext(String side, User account, Supplier supplier) {}

    private final UserRepository userRepository;
    private final SupplierRepository supplierRepository;

    public CurrentUserService(UserRepository userRepository, SupplierRepository supplierRepository) {
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
    }

    public User findOptionalUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof SoukProPrincipal principal)) {
            return null;
        }
        return userRepository.findById(principal.getUserId()).orElse(null);
    }

    public User requireUser() {
        User user = findOptionalUser();
        if (user == null) {
            throw ApiException.unauthorized("unauthorized", "Votre session a expiré. Reconnectez-vous.");
        }
        return user;
    }

    public User requireAdmin() {
        User user = requireUser();
        if (user.getRole() != Role.ADMIN) {
            throw ApiException.forbidden("Action réservée aux administrateurs.");
        }
        return user;
    }

    public User requireMerchant() {
        return requireMerchant("Espace réservé aux commerçants.");
    }

    public User requireMerchant(String forbiddenMessage) {
        User user = findOptionalUser();
        if (user == null || user.getRole() != Role.MERCHANT) {
            throw ApiException.forbidden(forbiddenMessage);
        }
        if (user.getStatus() == AccountStatus.SUSPENDED) {
            throw ApiException.forbidden("Votre compte est suspendu. Contactez le support SoukPro.");
        }
        return user;
    }

    public SupplierContext requireSupplier() {
        User user = findOptionalUser();
        if (user == null || user.getRole() != Role.SUPPLIER || user.getSupplierId() == null) {
            throw ApiException.forbidden("Espace réservé aux fournisseurs.");
        }
        Supplier supplier = supplierRepository.findById(user.getSupplierId())
                .orElseThrow(() -> ApiException.forbidden("Espace réservé aux fournisseurs."));
        if (supplier.getStatus() == SupplierStatus.SUSPENDED || supplier.getStatus() == SupplierStatus.REJECTED) {
            throw ApiException.forbidden("Votre compte fournisseur n’est pas actif. Contactez le support SoukPro.");
        }
        return new SupplierContext(user, supplier);
    }

    public ParticipantContext requireParticipant() {
        User user = findOptionalUser();
        if (user == null || user.getRole() == Role.ADMIN) {
            throw ApiException.forbidden("La messagerie est réservée aux commerçants et aux fournisseurs.");
        }
        if (user.getRole() == Role.SUPPLIER) {
            SupplierContext ctx = requireSupplier();
            return new ParticipantContext("supplier", ctx.account(), ctx.supplier());
        }
        if (user.getStatus() == AccountStatus.SUSPENDED) {
            throw ApiException.forbidden("Ce compte est suspendu.");
        }
        return new ParticipantContext("merchant", user, null);
    }
}
