package ma.soukpro.api.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import ma.soukpro.api.enums.ConversationType;

@Entity
@Table(name = "conversations")
public class Conversation {

    @Id
    @Column(name = "id", length = 100)
    private String id;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 20)
    private ConversationType type;

    @Column(name = "order_id", length = 50)
    private String orderId;

    @Column(name = "supplier_id", nullable = false, length = 100)
    private String supplierId;

    @Column(name = "merchant_id", nullable = false, length = 100)
    private String merchantId;

    @Column(name = "product_id", length = 120)
    private String productId;

    @Column(name = "last_read_merchant_at")
    private Instant lastReadMerchantAt;

    @Column(name = "last_read_supplier_at")
    private Instant lastReadSupplierAt;

    @Column(name = "deleted_merchant_name", length = 150)
    private String deletedMerchantName;

    @Column(name = "deleted_merchant_business_name", length = 150)
    private String deletedMerchantBusinessName;

    @Column(name = "deleted_supplier_name", length = 150)
    private String deletedSupplierName;

    @Column(name = "deleted_supplier_city", length = 100)
    private String deletedSupplierCity;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "conversation", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("at ASC")
    private List<Message> messages = new ArrayList<>();

    protected Conversation() {}

    public Conversation(String id, ConversationType type, String orderId, String supplierId,
                        String merchantId, String productId, Instant createdAt) {
        this.id = id;
        this.type = type;
        this.orderId = orderId;
        this.supplierId = supplierId;
        this.merchantId = merchantId;
        this.productId = productId;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public ConversationType getType() { return type; }
    public String getOrderId() { return orderId; }
    public String getSupplierId() { return supplierId; }
    public String getMerchantId() { return merchantId; }
    public String getProductId() { return productId; }
    public Instant getLastReadMerchantAt() { return lastReadMerchantAt; }
    public void setLastReadMerchantAt(Instant lastReadMerchantAt) { this.lastReadMerchantAt = lastReadMerchantAt; }
    public Instant getLastReadSupplierAt() { return lastReadSupplierAt; }
    public void setLastReadSupplierAt(Instant lastReadSupplierAt) { this.lastReadSupplierAt = lastReadSupplierAt; }
    public String getDeletedMerchantName() { return deletedMerchantName; }
    public String getDeletedMerchantBusinessName() { return deletedMerchantBusinessName; }
    public void freezeDeletedMerchant(String name, String businessName) {
        this.deletedMerchantName = name;
        this.deletedMerchantBusinessName = businessName;
    }
    public String getDeletedSupplierName() { return deletedSupplierName; }
    public String getDeletedSupplierCity() { return deletedSupplierCity; }
    public void freezeDeletedSupplier(String name, String city) {
        this.deletedSupplierName = name;
        this.deletedSupplierCity = city;
    }
    public Instant getCreatedAt() { return createdAt; }
    public List<Message> getMessages() { return messages; }
    public void addMessage(Message message) { this.messages.add(message); }
}
