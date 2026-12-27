package ma.soukpro.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import ma.soukpro.api.enums.MessageSenderType;

@Entity
@Table(name = "messages")
public class Message {

    @Id
    @Column(name = "id", length = 100)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "conversation_id", nullable = false)
    private Conversation conversation;

    @Column(name = "sender_side", nullable = false, length = 20)
    private MessageSenderType from;

    @Column(name = "author_id", length = 100)
    private String authorId;

    @Column(name = "body", nullable = false, length = 2000)
    private String body;

    @Column(name = "sent_at", nullable = false)
    private Instant at;

    protected Message() {}

    public Message(String id, Conversation conversation, MessageSenderType from, String authorId, String body, Instant at) {
        this.id = id;
        this.conversation = conversation;
        this.from = from;
        this.authorId = authorId;
        this.body = body;
        this.at = at;
    }

    public String getId() { return id; }
    public Conversation getConversation() { return conversation; }
    public MessageSenderType getFrom() { return from; }
    public String getAuthorId() { return authorId; }
    public String getBody() { return body; }
    public Instant getAt() { return at; }
}
