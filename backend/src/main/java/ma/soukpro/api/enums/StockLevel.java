package ma.soukpro.api.enums;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum StockLevel {
    IN_STOCK("in_stock"),
    LOW("low"),
    OUT("out");

    private final String value;

    StockLevel(String value) {
        this.value = value;
    }

    @JsonValue
    public String getValue() {
        return value;
    }

    @JsonCreator
    public static StockLevel fromValue(String raw) {
        if (raw == null) return null;
        String normalized = raw.trim().toLowerCase();
        return switch (normalized) {
            case "in_stock" -> IN_STOCK;
            case "low" -> LOW;
            case "out" -> OUT;
            default -> throw new IllegalArgumentException("Niveau de stock invalide : " + raw);
        };
    }
}
