package ma.soukpro.api.repository;

import java.util.List;
import ma.soukpro.api.entity.Notification;
import ma.soukpro.api.enums.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, String> {
    List<Notification> findByRecipientOrderByCreatedAtDesc(String recipient);
    void deleteByRecipientAndTypeAndConversationIdAndReadFalse(String recipient, NotificationType type, String conversationId);
    void deleteByRecipientAndProductId(String recipient, String productId);
    void deleteByRecipient(String recipient);
    void deleteBySupplierId(String supplierId);
    List<Notification> findByRecipientAndTypeAndConversationId(String recipient, NotificationType type, String conversationId);
}
