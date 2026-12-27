package ma.soukpro.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import ma.soukpro.api.enums.NotificationType;

@Entity
@Table(name = "notifications")
public class Notification {

    @Id
    @Column(name = "id", length = 120)
    private String id;

    /** 'admin' for shared admin inbox, or a user id. */
    @Column(name = "recipient", nullable = false, length = 100)
    private String recipient;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 40)
    private NotificationType type;

    @Column(name = "title", nullable = false, length = 160)
    private String title;

    @Column(name = "message", nullable = false, length = 500)
    private String message;

    @Column(name = "is_read", nullable = false)
    private boolean read;

    @Column(name = "supplier_id", length = 100)
    private String supplierId;

    @Column(name = "product_id", length = 120)
    private String productId;

    @Column(name = "order_id", length = 50)
    private String orderId;

    @Column(name = "conversation_id", length = 100)
    private String conversationId;

    @Column(name = "date_creation", nullable = false)
    private Instant createdAt;

    protected Notification() {}

    public Notification(String id, String recipient, NotificationType type, String title, String message,
                        boolean read, String supplierId, String productId, String orderId,
                        String conversationId, Instant createdAt) {
        this.id = id;
        this.recipient = recipient;
        this.type = type;
        this.title = title;
        this.message = message;
        this.read = read;
        this.supplierId = supplierId;
        this.productId = productId;
        this.orderId = orderId;
        this.conversationId = conversationId;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public String getRecipient() { return recipient; }
    public NotificationType getType() { return type; }
    public String getTitle() { return title; }
    public String getMessage() { return message; }
    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
    public String getSupplierId() { return supplierId; }
    public String getProductId() { return productId; }
    public String getOrderId() { return orderId; }
    public String getConversationId() { return conversationId; }
    public Instant getCreatedAt() { return createdAt; }
}
