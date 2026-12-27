package ma.soukpro.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;

/** Order line with frozen product name, unit and unit price snapshot (RG12). */
@Entity
@Table(name = "order_items")
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(name = "product_id", nullable = false, length = 120)
    private String productId;

    @Column(name = "nom_produit", nullable = false, length = 150)
    private String productName;

    @Column(name = "unit", nullable = false, length = 40)
    private String unit;

    @Column(name = "quantite", nullable = false)
    private int quantity;

    @Column(name = "prix_unitaire", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "sous_total", nullable = false, precision = 12, scale = 2)
    private BigDecimal lineTotal;

    protected OrderItem() {}

    public OrderItem(Order order, String productId, String productName, String unit,
                     int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {
        this.order = order;
        this.productId = productId;
        this.productName = productName;
        this.unit = unit;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.lineTotal = lineTotal;
    }

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public String getProductId() { return productId; }
    public String getProductName() { return productName; }
    public String getUnit() { return unit; }
    public int getQuantity() { return quantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public BigDecimal getLineTotal() { return lineTotal; }
}
