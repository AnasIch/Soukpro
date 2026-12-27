package ma.soukpro.api.service;

import java.time.Instant;
import java.util.Map;
import ma.soukpro.api.entity.ContactMessage;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.ContactMessageRepository;
import ma.soukpro.api.security.CurrentUserService;
import ma.soukpro.api.util.ReferenceData;
import ma.soukpro.api.util.ValidationUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ContactService {

    private final ContactMessageRepository contactMessageRepository;
    private final CurrentUserService currentUserService;

    public ContactService(ContactMessageRepository contactMessageRepository, CurrentUserService currentUserService) {
        this.contactMessageRepository = contactMessageRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public Map<String, Object> send(String nameRaw, String emailRaw, String phoneRaw,
                                    String profile, String subject, String orderIdRaw, String messageRaw) {
        String name = nameRaw == null ? "" : nameRaw.trim();
        String email = emailRaw == null ? "" : emailRaw.trim();
        String phone = phoneRaw == null ? "" : phoneRaw.trim();
        String message = messageRaw == null ? "" : messageRaw.trim();
        String orderId = orderIdRaw == null ? "" : orderIdRaw.trim();

        if (name.length() < 2) throw ApiException.validation("Indiquez votre nom.");
        if (!ValidationUtils.isEmail(email)) throw ApiException.validation("Saisissez une adresse email valide.");
        if (!phone.isEmpty() && !ValidationUtils.isMoroccanPhone(phone)) {
            throw ApiException.validation("Saisissez un numéro marocain valide.");
        }
        if (profile == null || !ReferenceData.CONTACT_PROFILES.contains(profile)) {
            throw ApiException.validation("Indiquez qui vous êtes.");
        }
        if (subject == null || !ReferenceData.CONTACT_SUBJECTS.contains(subject)) {
            throw ApiException.validation("Choisissez un sujet.");
        }
        if (message.length() < 10) throw ApiException.validation("Décrivez votre demande en quelques mots.");
        if (message.length() > ValidationUtils.CONTACT_MESSAGE_MAX) {
            throw ApiException.validation(ValidationUtils.CONTACT_MESSAGE_MAX + " caractères au maximum.");
        }

        String reference = "SP-" + Long.toString(System.currentTimeMillis(), 36).toUpperCase();
        if (reference.length() > 9) {
            reference = "SP-" + reference.substring(reference.length() - 6);
        }
        User user = currentUserService.findOptionalUser();
        ContactMessage entity = new ContactMessage(
                ValidationHelper.newId("contact"),
                reference,
                name,
                email,
                phone,
                profile,
                subject,
                orderId.isEmpty() ? null : orderId,
                message,
                user == null ? null : user.getId(),
                Instant.now());
        contactMessageRepository.save(entity);
        return Map.of("reference", reference);
    }
}
