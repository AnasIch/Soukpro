package ma.soukpro.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "contact_messages")
public class ContactMessage {

    @Id
    @Column(name = "id", length = 100)
    private String id;

    @Column(name = "reference", nullable = false, unique = true, length = 30)
    private String reference;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "email", nullable = false, length = 150)
    private String email;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "profile", nullable = false, length = 30)
    private String profile;

    @Column(name = "subject", nullable = false, length = 40)
    private String subject;

    @Column(name = "order_id", length = 50)
    private String orderId;

    @Column(name = "message", nullable = false, length = 2000)
    private String message;

    @Column(name = "account_id", length = 100)
    private String accountId;

    @Column(name = "created_at", nullable = false)
    private Instant at;

    protected ContactMessage() {}

    public ContactMessage(String id, String reference, String name, String email, String phone,
                          String profile, String subject, String orderId, String message,
                          String accountId, Instant at) {
        this.id = id;
        this.reference = reference;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.profile = profile;
        this.subject = subject;
        this.orderId = orderId;
        this.message = message;
        this.accountId = accountId;
        this.at = at;
    }

    public String getId() { return id; }
    public String getReference() { return reference; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getProfile() { return profile; }
    public String getSubject() { return subject; }
    public String getOrderId() { return orderId; }
    public String getMessage() { return message; }
    public String getAccountId() { return accountId; }
    public Instant getAt() { return at; }
}
