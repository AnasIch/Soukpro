package ma.soukpro.api.entity;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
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
import ma.soukpro.api.enums.SupplierStatus;

@Entity
@Table(name = "suppliers")
public class Supplier {

    @Id
    @Column(name = "id", length = 100)
    private String id;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "contact_name", nullable = false, length = 150)
    private String contactName;

    @Column(name = "email", nullable = false, length = 150)
    private String email;

    @Column(name = "phone", nullable = false, length = 30)
    private String phone;

    @Column(name = "address", length = 255)
    private String address;

    @Column(name = "city", nullable = false, length = 100)
    private String city;

    @Column(name = "region", length = 120)
    private String region;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "business_category", length = 80)
    private String businessCategory;

    @Column(name = "since_year", nullable = false)
    private int since;

    @Column(name = "response_time", length = 30)
    private String responseTime;

    @Column(name = "logo_color", length = 30)
    private String logoColor;

    @Column(name = "verified", nullable = false)
    private boolean verified;

    @Column(name = "recommended", nullable = false)
    private boolean recommended;

    @Column(name = "rating", nullable = false)
    private double rating;

    @Column(name = "review_count", nullable = false)
    private int reviewCount;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private SupplierStatus status = SupplierStatus.PENDING;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "supplier_history", joinColumns = @JoinColumn(name = "supplier_id"))
    @OrderColumn(name = "step_order")
    private List<StatusHistoryEntry> history = new ArrayList<>();

    protected Supplier() {}

    public Supplier(String id, String name, String contactName, String email, String phone, String address,
                    String city, String region, String description, String businessCategory, int since,
                    String responseTime, String logoColor, boolean verified, boolean recommended, double rating,
                    int reviewCount, SupplierStatus status, String rejectionReason, Instant createdAt) {
        this.id = id;
        this.name = name;
        this.contactName = contactName;
        this.email = email;
        this.phone = phone;
        this.address = address;
        this.city = city;
        this.region = region;
        this.description = description;
        this.businessCategory = businessCategory;
        this.since = since;
        this.responseTime = responseTime;
        this.logoColor = logoColor;
        this.verified = verified;
        this.recommended = recommended;
        this.rating = rating;
        this.reviewCount = reviewCount;
        this.status = status;
        this.rejectionReason = rejectionReason;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getContactName() { return contactName; }
    public void setContactName(String contactName) { this.contactName = contactName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getRegion() { return region; }
    public void setRegion(String region) { this.region = region; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getBusinessCategory() { return businessCategory; }
    public void setBusinessCategory(String businessCategory) { this.businessCategory = businessCategory; }
    public int getSince() { return since; }
    public void setSince(int since) { this.since = since; }
    public String getResponseTime() { return responseTime; }
    public void setResponseTime(String responseTime) { this.responseTime = responseTime; }
    public String getLogoColor() { return logoColor; }
    public void setLogoColor(String logoColor) { this.logoColor = logoColor; }
    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }
    public boolean isRecommended() { return recommended; }
    public void setRecommended(boolean recommended) { this.recommended = recommended; }
    public double getRating() { return rating; }
    public int getReviewCount() { return reviewCount; }
    public SupplierStatus getStatus() { return status; }
    public void setStatus(SupplierStatus status) { this.status = status; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public Instant getCreatedAt() { return createdAt; }
    public List<StatusHistoryEntry> getHistory() { return history; }
    public void addHistory(StatusHistoryEntry entry) { this.history.add(entry); }
}
