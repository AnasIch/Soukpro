package ma.soukpro.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.time.Instant;

/** Shared embeddable representing a status timeline entry across accounts, suppliers, products and orders. */
@Embeddable
public class StatusHistoryEntry {

    @Column(name = "status", nullable = false, length = 30)
    private String status;

    @Column(name = "changed_at", nullable = false)
    private Instant at;

    @Column(name = "reason", length = 500)
    private String reason;

    @Column(name = "actor", length = 80)
    private String by;

    protected StatusHistoryEntry() {}

    public StatusHistoryEntry(String status, Instant at, String reason, String by) {
        this.status = status;
        this.at = at;
        this.reason = reason;
        this.by = by;
    }

    public String getStatus() {
        return status;
    }

    public Instant getAt() {
        return at;
    }

    public String getReason() {
        return reason;
    }

    public String getBy() {
        return by;
    }
}
