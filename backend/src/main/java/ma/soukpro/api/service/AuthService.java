package ma.soukpro.api.service;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Instant;
import java.time.Year;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import ma.soukpro.api.entity.StatusHistoryEntry;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.AccountStatus;
import ma.soukpro.api.enums.NotificationType;
import ma.soukpro.api.enums.Role;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import ma.soukpro.api.security.SecurityConfig;
import ma.soukpro.api.security.SoukProPrincipal;
import ma.soukpro.api.util.ReferenceData;
import ma.soukpro.api.util.TextUtils;
import ma.soukpro.api.util.ValidationUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final SupplierRepository supplierRepository;
    private final NotificationService notificationService;
    private final PasswordEncoder passwordEncoder;
    private final SecurityContextRepository contextRepository;
    private final DtoMapper mapper;

    public AuthService(UserRepository userRepository, SupplierRepository supplierRepository,
                       NotificationService notificationService, PasswordEncoder passwordEncoder,
                       SecurityContextRepository contextRepository, DtoMapper mapper) {
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.notificationService = notificationService;
        this.passwordEncoder = passwordEncoder;
        this.contextRepository = contextRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> login(String identifierRaw, String password,
                                     HttpServletRequest request, HttpServletResponse response) {
        if (identifierRaw == null || identifierRaw.isBlank() || password == null || password.isEmpty()) {
            throw ApiException.unauthorized("invalid_credentials", "Email, identifiant ou mot de passe incorrect.");
        }
        String identifier = identifierRaw.trim().toLowerCase();
        Optional<User> accountOpt = userRepository.findByEmailIgnoreCase(identifier)
                .or(() -> userRepository.findByUsernameIgnoreCase(identifier));
        User account = accountOpt.orElseThrow(() ->
                ApiException.unauthorized("invalid_credentials", "Email, identifiant ou mot de passe incorrect."));
        if (!passwordEncoder.matches(password, account.getPasswordHash())) {
            throw ApiException.unauthorized("invalid_credentials", "Email, identifiant ou mot de passe incorrect.");
        }

        Supplier supplier = account.getSupplierId() == null ? null
                : supplierRepository.findById(account.getSupplierId()).orElse(null);
        AccountStatus effectiveStatus = BusinessRules.effectiveAccountStatus(account, supplier);
        if (effectiveStatus == AccountStatus.SUSPENDED) {
            throw ApiException.forbidden("account_suspended", "Ce compte est suspendu. Contactez le support SoukPro.");
        }
        if (supplier != null && supplier.getStatus() == SupplierStatus.REJECTED) {
            throw ApiException.forbidden("account_rejected", "Votre demande d’inscription fournisseur a été refusée.");
        }

        SecurityConfig.establishSession(SoukProPrincipal.from(account), request, response, contextRepository);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("user", mapper.toPublicUser(account, supplier));
        result.put("token", request.getSession(false).getId());
        return result;
    }

    public void logout(HttpServletRequest request) {
        var session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
    }

    @Transactional
    public Map<String, Object> register(String roleRaw, Map<String, Object> values) {
        if (values == null) {
            throw ApiException.validation("Informations d’inscription manquantes.");
        }
        Role role;
        try {
            role = Role.fromValue(roleRaw);
        } catch (IllegalArgumentException ex) {
            throw ApiException.validation("Choisissez un type de compte valide (commerçant ou fournisseur).");
        }
        if (role == Role.ADMIN) {
            throw ApiException.forbidden("La création de compte administrateur n’est pas autorisée.");
        }

        String email = str(values.get("email")).toLowerCase();
        String password = values.get("password") == null ? "" : String.valueOf(values.get("password"));
        if (!ValidationUtils.isEmail(email)) {
            throw ApiException.validation("Saisissez une adresse email valide (ex. nom@entreprise.ma).");
        }
        if (!ValidationUtils.isStrongPassword(password)) {
            throw ApiException.validation("Au moins 8 caractères, dont une lettre et un chiffre.");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("email_taken", "Un compte existe déjà avec cette adresse email.");
        }

        String phone = str(values.get("phone"));
        if (!ValidationUtils.isMoroccanPhone(phone)) {
            throw ApiException.validation("Saisissez un numéro marocain valide (ex. 06 12 34 56 78).");
        }
        String city = str(values.get("city"));
        if (city.isEmpty()) {
            throw ApiException.validation("Choisissez une ville.");
        }

        Instant now = Instant.now();
        String passwordHash = passwordEncoder.encode(password);

        if (role == Role.SUPPLIER) {
            String companyName = str(values.get("companyName"));
            String contactName = str(values.get("contactName"));
            String address = str(values.get("address"));
            String businessCategory = str(values.get("businessCategory"));
            String description = str(values.get("description"));
            if (companyName.length() < 2) {
                throw ApiException.validation("Indiquez le nom de l’entreprise.");
            }
            if (contactName.length() < 2) {
                throw ApiException.validation("Indiquez le nom du responsable.");
            }
            String supplierId = TextUtils.uniqueSlug(companyName,
                    supplierRepository.findAll().stream().map(Supplier::getId).toList());
            Supplier supplier = new Supplier(
                    supplierId,
                    companyName,
                    contactName,
                    email,
                    phone,
                    address,
                    city,
                    ReferenceData.CITY_REGIONS.getOrDefault(city, ""),
                    description,
                    businessCategory,
                    Year.now().getValue(),
                    "< 24 h",
                    "primary",
                    false,
                    false,
                    0.0,
                    0,
                    SupplierStatus.PENDING,
                    null,
                    now);
            supplier.addHistory(new StatusHistoryEntry("PENDING", now, null, null));
            supplierRepository.save(supplier);

            User user = new User(
                    "u-s-" + supplierId,
                    contactName,
                    null,
                    email,
                    passwordHash,
                    Role.SUPPLIER,
                    AccountStatus.ACTIVE,
                    companyName,
                    null,
                    city,
                    phone,
                    supplierId,
                    null,
                    now);
            userRepository.save(user);

            notificationService.add(
                    NotificationService.ADMIN_INBOX,
                    NotificationType.SUPPLIER_REQUEST,
                    "Nouvelle demande fournisseur",
                    supplier.getName() + " (" + supplier.getCity() + ") demande à vendre sur SoukPro.",
                    supplierId, null, null, null);

            return Map.of("user", mapper.toPublicUser(user, supplier));
        }

        String fullName = str(values.get("fullName"));
        String businessName = str(values.get("businessName"));
        String businessCategory = str(values.get("businessCategory"));
        if (fullName.length() < 2) {
            throw ApiException.validation("Saisissez votre nom complet.");
        }
        if (businessName.length() < 2) {
            throw ApiException.validation("Indiquez le nom de votre commerce.");
        }
        User merchant = new User(
                ValidationHelper.newId("u-m"),
                fullName,
                null,
                email,
                passwordHash,
                Role.MERCHANT,
                AccountStatus.ACTIVE,
                businessName,
                businessCategory,
                city,
                phone,
                null,
                null,
                now);
        userRepository.save(merchant);
        return Map.of("user", mapper.toPublicUser(merchant, null));
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw).trim();
    }
}
