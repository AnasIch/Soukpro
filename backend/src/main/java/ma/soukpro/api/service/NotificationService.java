package ma.soukpro.api.service;

import java.time.Instant;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.soukpro.api.entity.Notification;
import ma.soukpro.api.enums.NotificationType;
import ma.soukpro.api.enums.Role;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    public static final String ADMIN_INBOX = "admin";

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public String inboxOf(User user) {
        return user.getRole() == Role.ADMIN ? ADMIN_INBOX : user.getId();
    }

    @Transactional
    public Notification add(String recipient, NotificationType type, String title, String message,
                            String supplierId, String productId, String orderId, String conversationId) {
        Notification notification = new Notification(
                ValidationHelper.newId("n"),
                recipient,
                type,
                title,
                message,
                false,
                supplierId,
                productId,
                orderId,
                conversationId,
                Instant.now());
        return notificationRepository.save(notification);
    }

    @Transactional
    public void replaceUnreadMessageNotification(String recipient, String title, String message,
                                                 String conversationId, String orderId) {
        notificationRepository.deleteByRecipientAndTypeAndConversationIdAndReadFalse(
                recipient, NotificationType.MESSAGE, conversationId);
        add(recipient, NotificationType.MESSAGE, title, message, null, null, orderId, conversationId);
    }

    @Transactional
    public void markConversationNotificationsRead(String recipient, String conversationId) {
        List<Notification> list = notificationRepository.findByRecipientAndTypeAndConversationId(
                recipient, NotificationType.MESSAGE, conversationId);
        for (Notification n : list) {
            if (!n.isRead()) {
                n.setRead(true);
            }
        }
        notificationRepository.saveAll(list);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> listFor(User user) {
        String inbox = inboxOf(user);
        List<Notification> notifications = notificationRepository.findByRecipientOrderByCreatedAtDesc(inbox);
        notifications.sort(Comparator.comparing(Notification::getCreatedAt).reversed());
        List<Map<String, Object>> items = notifications.stream().map(this::toMap).toList();
        long unreadCount = notifications.stream().filter(n -> !n.isRead()).count();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("items", items);
        result.put("unreadCount", unreadCount);
        return result;
    }

    @Transactional
    public void markRead(User user, String id) {
        String inbox = inboxOf(user);
        notificationRepository.findById(id).ifPresent(notification -> {
            if (inbox.equals(notification.getRecipient())) {
                notification.setRead(true);
                notificationRepository.save(notification);
            }
        });
    }

    @Transactional
    public void markAllRead(User user) {
        String inbox = inboxOf(user);
        List<Notification> notifications = notificationRepository.findByRecipientOrderByCreatedAtDesc(inbox);
        for (Notification n : notifications) {
            n.setRead(true);
        }
        notificationRepository.saveAll(notifications);
    }

    private Map<String, Object> toMap(Notification n) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", n.getId());
        m.put("recipient", n.getRecipient());
        m.put("type", n.getType().name());
        m.put("title", n.getTitle());
        m.put("message", n.getMessage());
        m.put("read", n.isRead());
        m.put("createdAt", n.getCreatedAt().toString());
        if (n.getSupplierId() != null) m.put("supplierId", n.getSupplierId());
        if (n.getProductId() != null) m.put("productId", n.getProductId());
        if (n.getOrderId() != null) m.put("orderId", n.getOrderId());
        if (n.getConversationId() != null) m.put("conversationId", n.getConversationId());
        return m;
    }
}
