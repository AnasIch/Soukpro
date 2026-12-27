package ma.soukpro.api.entity;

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
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import ma.soukpro.api.enums.AccountStatus;
import ma.soukpro.api.enums.Role;

@Entity
@Table(name = "users")
public class User {

    @Id
    @Column(name = "id", length = 100)
    private String id;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "username", unique = true, length = 80)
    private String username;

    @Column(name = "email", nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "role", nullable = false, length = 30)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private AccountStatus status = AccountStatus.ACTIVE;

    @Column(name = "business_name", length = 150)
    private String businessName;

    @Column(name = "business_type", length = 120)
    private String businessType;

    @Column(name = "city", length = 100)
    private String city;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "supplier_id", unique = true, length = 100)
    private String supplierId;

    @Embedded
    private DeliveryInfo delivery;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "user_history", joinColumns = @JoinColumn(name = "user_id"))
    @OrderColumn(name = "step_order")
    private List<StatusHistoryEntry> history = new ArrayList<>();

    protected User() {}

    public User(String id, String name, String username, String email, String passwordHash, Role role,
                AccountStatus status, String businessName, String businessType, String city, String phone,
                String supplierId, DeliveryInfo delivery, Instant createdAt) {
        this.id = id;
        this.name = name;
        this.username = username;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.status = status;
        this.businessName = businessName;
        this.businessType = businessType;
        this.city = city;
        this.phone = phone;
        this.supplierId = supplierId;
        this.delivery = delivery;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public Role getRole() { return role; }
    public AccountStatus getStatus() { return status; }
    public void setStatus(AccountStatus status) { this.status = status; }
    public String getBusinessName() { return businessName; }
    public void setBusinessName(String businessName) { this.businessName = businessName; }
    public String getBusinessType() { return businessType; }
    public void setBusinessType(String businessType) { this.businessType = businessType; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getSupplierId() { return supplierId; }
    public void setSupplierId(String supplierId) { this.supplierId = supplierId; }
    public DeliveryInfo getDelivery() { return delivery; }
    public void setDelivery(DeliveryInfo delivery) { this.delivery = delivery; }
    public Instant getCreatedAt() { return createdAt; }
    public List<StatusHistoryEntry> getHistory() { return history; }
    public void addHistory(StatusHistoryEntry entry) { this.history.add(entry); }
}
