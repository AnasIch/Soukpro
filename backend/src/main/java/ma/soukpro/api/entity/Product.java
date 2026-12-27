package ma.soukpro.api.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import ma.soukpro.api.enums.ProductStatus;
import ma.soukpro.api.enums.StockLevel;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @Column(name = "id", length = 120)
    private String id;

    @Column(name = "supplier_id", nullable = false, length = 100)
    private String supplierId;

    @Column(name = "category_id", nullable = false, length = 80)
    private String category;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "brand", length = 100)
    private String brand;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "prix_reference", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "unit", nullable = false, length = 40)
    private String unit;

    @Column(name = "unit_plural", length = 40)
    private String unitPlural;

    @Column(name = "quantite_min", nullable = false)
    private int minQuantity;

    @Column(name = "stock_level", nullable = false, length = 20)
    private StockLevel stock;

    @Column(name = "stock_quantity")
    private Integer stockQuantity;

    @Lob
    @Column(name = "photo", columnDefinition = "LONGTEXT")
    private String photo;

    @Column(name = "alt", length = 200)
    private String alt;

    @Column(name = "rating", nullable = false)
    private double rating;

    @Column(name = "review_count", nullable = false)
    private int reviewCount;

    @Column(name = "sales", nullable = false)
    private int sales;

    @Column(name = "featured", nullable = false)
    private boolean featured;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private ProductStatus status = ProductStatus.PENDING;

    @Column(name = "rejection_reason", length = 500)
    private String rejectionReason;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_history", joinColumns = @JoinColumn(name = "product_id"))
    @OrderColumn(name = "step_order")
    private List<StatusHistoryEntry> history = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("minQuantity ASC")
    private List<PriceRange> priceRanges = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProductImage> images = new ArrayList<>();

    protected Product() {}

    public Product(String id, String supplierId, String category, String name, String brand, String description,
                   BigDecimal price, String unit, String unitPlural, int minQuantity, StockLevel stock,
                   Integer stockQuantity, String photo, String alt, double rating, int reviewCount, int sales,
                   boolean featured, ProductStatus status, String rejectionReason, Instant createdAt) {
        this.id = id;
        this.supplierId = supplierId;
        this.category = category;
        this.name = name;
        this.brand = brand;
        this.description = description;
        this.price = price;
        this.unit = unit;
        this.unitPlural = unitPlural;
        this.minQuantity = minQuantity;
        this.stock = stock;
        this.stockQuantity = stockQuantity;
        this.photo = photo;
        this.alt = alt;
        this.rating = rating;
        this.reviewCount = reviewCount;
        this.sales = sales;
        this.featured = featured;
        this.status = status;
        this.rejectionReason = rejectionReason;
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public String getSupplierId() { return supplierId; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public String getUnitPlural() { return unitPlural; }
    public void setUnitPlural(String unitPlural) { this.unitPlural = unitPlural; }
    public int getMinQuantity() { return minQuantity; }
    public void setMinQuantity(int minQuantity) { this.minQuantity = minQuantity; }
    public StockLevel getStock() { return stock; }
    public void setStock(StockLevel stock) { this.stock = stock; }
    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }
    public String getPhoto() { return photo; }
    public void setPhoto(String photo) { this.photo = photo; }
    public String getAlt() { return alt; }
    public void setAlt(String alt) { this.alt = alt; }
    public double getRating() { return rating; }
    public int getReviewCount() { return reviewCount; }
    public int getSales() { return sales; }
    public void setSales(int sales) { this.sales = sales; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public ProductStatus getStatus() { return status; }
    public void setStatus(ProductStatus status) { this.status = status; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    public List<StatusHistoryEntry> getHistory() { return history; }
    public void addHistory(StatusHistoryEntry entry) { this.history.add(entry); }
    public List<PriceRange> getPriceRanges() { return priceRanges; }
    public void replacePriceRanges(List<PriceRange> newRanges) {
        this.priceRanges.clear();
        this.priceRanges.addAll(newRanges);
    }
    public List<ProductImage> getImages() { return images; }
}
