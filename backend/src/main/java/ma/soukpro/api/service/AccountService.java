package ma.soukpro.api.service;

import java.util.Map;
import ma.soukpro.api.entity.DeliveryInfo;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import ma.soukpro.api.security.CurrentUserService;
import ma.soukpro.api.util.TextUtils;
import ma.soukpro.api.util.ValidationUtils;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AccountService {

    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;
    private final SupplierRepository supplierRepository;
    private final PasswordEncoder passwordEncoder;
    private final DtoMapper mapper;

    public AccountService(CurrentUserService currentUserService, UserRepository userRepository,
                          SupplierRepository supplierRepository, PasswordEncoder passwordEncoder,
                          DtoMapper mapper) {
        this.currentUserService = currentUserService;
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.passwordEncoder = passwordEncoder;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getMyAccount() {
        User account = currentUserService.requireUser();
        Supplier supplier = account.getSupplierId() == null ? null
                : supplierRepository.findById(account.getSupplierId()).orElse(null);
        return mapper.toPublicUser(account, supplier);
    }

    @Transactional
    public Map<String, Object> updateMyProfile(String nameRaw, String emailRaw, String phoneRaw) {
        User account = currentUserService.requireUser();
        String name = TextUtils.collapseOrdinarySpaces(nameRaw);
        String email = emailRaw == null ? "" : emailRaw.trim().toLowerCase();
        String phone = phoneRaw == null ? "" : phoneRaw.trim();
        if (name.length() < 2) {
            throw ApiException.validation("Saisissez votre nom complet.");
        }
        if (!ValidationUtils.isEmail(email)) {
            throw ApiException.validation("Saisissez une adresse email valide (ex. nom@entreprise.ma).");
        }
        if (!phone.isEmpty() && !ValidationUtils.isMoroccanPhone(phone)) {
            throw ApiException.validation("Saisissez un numéro marocain valide (ex. 06 12 34 56 78).");
        }
        if (userRepository.existsByEmailIgnoreCaseAndIdNot(email, account.getId())) {
            throw ApiException.conflict("email_taken", "Un autre compte utilise déjà cette adresse email.");
        }
        account.setName(name);
        account.setEmail(email);
        account.setPhone(phone);
        userRepository.save(account);
        Supplier supplier = account.getSupplierId() == null ? null
                : supplierRepository.findById(account.getSupplierId()).orElse(null);
        return mapper.toPublicUser(account, supplier);
    }

    @Transactional
    public void changeMyPassword(String currentPassword, String newPassword) {
        User account = currentUserService.requireUser();
        if (currentPassword == null || !passwordEncoder.matches(currentPassword, account.getPasswordHash())) {
            throw ApiException.badRequest("wrong_password", "Le mot de passe actuel est incorrect.");
        }
        if (!ValidationUtils.isStrongPassword(newPassword)) {
            throw ApiException.validation("Au moins 8 caractères, dont une lettre et un chiffre.");
        }
        if (newPassword.equals(currentPassword)) {
            throw ApiException.validation("Le nouveau mot de passe doit être différent de l’actuel.");
        }
        account.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(account);
    }

    @Transactional
    public Map<String, Object> updateMyDelivery(String address, String city, String phone) {
        User merchant = currentUserService.requireMerchant();
        DeliveryInfo delivery = ValidationHelper.cleanDelivery(address, city, phone);
        merchant.setDelivery(delivery);
        userRepository.save(merchant);
        return mapper.toPublicUser(merchant, null);
    }
}
