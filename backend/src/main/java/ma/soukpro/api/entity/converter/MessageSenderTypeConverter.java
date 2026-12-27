package ma.soukpro.api.entity.converter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import ma.soukpro.api.enums.MessageSenderType;

@Converter(autoApply = true)
public class MessageSenderTypeConverter implements AttributeConverter<MessageSenderType, String> {

    @Override
    public String convertToDatabaseColumn(MessageSenderType attribute) {
        return attribute == null ? null : attribute.getValue();
    }

    @Override
    public MessageSenderType convertToEntityAttribute(String dbData) {
        return dbData == null ? null : MessageSenderType.fromValue(dbData);
    }
}
