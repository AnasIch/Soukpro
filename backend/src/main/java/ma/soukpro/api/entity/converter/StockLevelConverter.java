package ma.soukpro.api.entity.converter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import ma.soukpro.api.enums.StockLevel;

@Converter(autoApply = true)
public class StockLevelConverter implements AttributeConverter<StockLevel, String> {

    @Override
    public String convertToDatabaseColumn(StockLevel attribute) {
        return attribute == null ? null : attribute.getValue();
    }

    @Override
    public StockLevel convertToEntityAttribute(String dbData) {
        return dbData == null ? null : StockLevel.fromValue(dbData);
    }
}
