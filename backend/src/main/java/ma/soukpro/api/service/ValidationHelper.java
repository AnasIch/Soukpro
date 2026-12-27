package ma.soukpro.api.service;

import java.util.UUID;
import ma.soukpro.api.entity.DeliveryInfo;
import ma.soukpro.api.enums.PaymentMethod;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.util.TextUtils;
import ma.soukpro.api.util.ValidationUtils;

/** Shared input cleaning & validation matching frontend/src/services/rules.js. */
public final class ValidationHelper {

    private ValidationHelper() {}

    public static String newId(String prefix) {
        return prefix + "-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12);
    }

    public static DeliveryInfo cleanDelivery(String addressRaw, String cityRaw, String phoneRaw) {
        String address = TextUtils.collapseOrdinarySpaces(addressRaw);
        String city = cityRaw == null ? "" : cityRaw.trim();
        String phone = phoneRaw == null ? "" : phoneRaw.trim();
        if (address.length() < 5) {
            throw ApiException.validation("Indiquez l’adresse de livraison.");
        }
        if (address.length() > 160) {
            throw ApiException.validation("L’adresse ne doit pas dépasser 160 caractères.");
        }
        if (city.isEmpty()) {
            throw ApiException.validation("Choisissez la ville de livraison.");
        }
        if (!ValidationUtils.isMoroccanPhone(phone)) {
            throw ApiException.validation("Saisissez un numéro marocain valide (ex. 06 12 34 56 78).");
        }
        return new DeliveryInfo(address, city, phone);
    }

    public static PaymentMethod parsePaymentMethod(String raw) {
        if (raw == null || raw.isBlank()) {
            throw ApiException.validation("Choisissez un mode de paiement.");
        }
        try {
            return PaymentMethod.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw ApiException.validation("Choisissez un mode de paiement.");
        }
    }

    public static String cleanOrderNote(String noteRaw) {
        String text = noteRaw == null ? "" : noteRaw.trim();
        if (text.length() > ValidationUtils.ORDER_NOTE_MAX) {
            throw ApiException.validation("La note ne doit pas dépasser " + ValidationUtils.ORDER_NOTE_MAX + " caractères.");
        }
        return text;
    }

    public static String cleanMessageBody(String bodyRaw) {
        String text = bodyRaw == null ? "" : bodyRaw.trim();
        if (text.isEmpty()) {
            throw ApiException.validation("Écrivez votre message.");
        }
        if (text.length() > ValidationUtils.MESSAGE_MAX) {
            throw ApiException.validation(ValidationUtils.MESSAGE_MAX + " caractères au maximum.");
        }
        return text;
    }
}
