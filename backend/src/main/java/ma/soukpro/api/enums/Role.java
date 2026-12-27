package ma.soukpro.api.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/** User roles matching both frontend keys (admin / commercant / fournisseur) and CDC roles. */
public enum Role {
    ADMIN("admin"),
    MERCHANT("commercant"),
    SUPPLIER("fournisseur");

    private final String value;

    Role(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static Role fromValue(String raw) {
        if (raw == null) return null;
        String normalized = raw.trim().toLowerCase();
        return switch (normalized) {
            case "admin" -> ADMIN;
            case "commercant", "merchant", "client" -> MERCHANT;
            case "fournisseur", "supplier" -> SUPPLIER;
            default -> throw new IllegalArgumentException("Rôle invalide : " + raw);
        };
    }
}
