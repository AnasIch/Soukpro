package ma.soukpro.api.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum MessageSenderType {
    MERCHANT("merchant"),
    SUPPLIER("supplier"),
    SYSTEM("system");

    private final String value;

    MessageSenderType(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static MessageSenderType fromValue(String raw) {
        if (raw == null) return null;
        return switch (raw.trim().toLowerCase()) {
            case "merchant" -> MERCHANT;
            case "supplier" -> SUPPLIER;
            case "system" -> SYSTEM;
            default -> throw new IllegalArgumentException("Expéditeur invalide : " + raw);
        };
    }
}
