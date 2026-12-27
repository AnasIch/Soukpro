package ma.soukpro.api.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import ma.soukpro.api.enums.OrderStatus;
import ma.soukpro.api.enums.PaymentMethod;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    @Column(name = "id", length = 50)
    private String id;

    @Column(name = "merchant_id", nullable = false, length = 100)
    private String merchantId;

    @Column(name = "supplier_id", nullable = false, length = 100)
    private String supplierId;

    @Column(name = "city", nullable = false, length = 100)
    private String city;

    @Embedded
    private DeliveryInfo delivery;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment", nullable = false, length = 30)
    private PaymentMethod payment = PaymentMethod.ON_DELIVERY;

    @Column(name = "note", length = 500)
    private String note;

    @Column(name = "montant_total", nullable = false, precision = 12, scale = 2)
    private BigDecimal total;

    @Enumerated(EnumType.STRING)
    @Column(name = "statut", nullable = false, length = 30)
    private OrderStatus status = OrderStatus.PENDING;

    @Column(name = "cancelled_by", length = 30)
    private String cancelledBy;

    // Snapshots kept when a merchant or supplier account is deleted (preserves history & revenue).
    @Column(name = "deleted_merchant_name", length = 150)
    private String deletedMerchantName;

    @Column(name = "deleted_merchant_business_name", length = 150)
    private String deletedMerchantBusinessName;

    @Column(name = "deleted_supplier_name", length = 150)
    private String deletedSupplierName;

    @Column(name = "deleted_supplier_city", length = 100)
    private String deletedSupplierCity;

    @Column(name = "date_commande", nullable = false)
    private Instant createdAt;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderColumn(name = "line_order")
    private List<OrderItem> lines = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "order_history", joinColumns = @JoinColumn(name = "order_id"))
    @OrderColumn(name = "step_order")
    private List<StatusHistoryEntry> history = new ArrayList<>();

    protected Order() {}

    public Order(String id, String merchantId, String supplierId, String city, DeliveryInfo delivery,
                 PaymentMethod payment, String note, BigDecimal total, OrderStatus status, Instant createdAt) {
        this.id = id;
        this.merchantId = merchantId;
        this.supplierId = supplierId;
        this.city = city;
        this.delivery = delivery;
        this.payment = payment;
        this.note = note;
        this.total = total;
        this.status = status;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public String getMerchantId() { return merchantId; }
    public String getSupplierId() { return supplierId; }
    public String getCity() { return city; }
    public DeliveryInfo getDelivery() { return delivery; }
    public PaymentMethod getPayment() { return payment; }
    public String getNote() { return note; }
    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }
    public OrderStatus getStatus() { return status; }
    public void setStatus(OrderStatus status) { this.status = status; }
    public String getCancelledBy() { return cancelledBy; }
    public void setCancelledBy(String cancelledBy) { this.cancelledBy = cancelledBy; }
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
    public List<OrderItem> getLines() { return lines; }
    public void addLine(OrderItem item) { this.lines.add(item); }
    public List<StatusHistoryEntry> getHistory() { return history; }
    public void addHistory(StatusHistoryEntry entry) { this.history.add(entry); }
}
