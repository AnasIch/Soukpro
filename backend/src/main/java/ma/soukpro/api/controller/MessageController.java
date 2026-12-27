package ma.soukpro.api.controller;

import java.util.List;
import java.util.Map;
import ma.soukpro.api.service.MessageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/messages")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping("/conversations")
    public List<Map<String, Object>> listConversations() {
        return messageService.listMyConversations();
    }

    @GetMapping("/conversations/{id}")
    public Map<String, Object> getConversation(@PathVariable String id) {
        return messageService.getConversation(id);
    }

    @GetMapping("/orders/{orderId}")
    public Map<String, Object> getOrderConversation(@PathVariable String orderId) {
        return messageService.getOrderConversation(orderId);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> send(@RequestBody Map<String, Object> body) {
        Map<String, Object> conv = messageService.sendMessage(
                str(body.get("conversationId")),
                str(body.get("orderId")),
                str(body.get("body")));
        return ResponseEntity.status(HttpStatus.CREATED).body(conv);
    }

    @PostMapping("/inquiries")
    public ResponseEntity<Map<String, Object>> startInquiry(@RequestBody Map<String, Object> body) {
        Map<String, Object> conv = messageService.startInquiry(
                str(body.get("supplierId")),
                str(body.get("productId")),
                str(body.get("body")));
        return ResponseEntity.status(HttpStatus.CREATED).body(conv);
    }

    @PatchMapping("/conversations/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable String id) {
        messageService.markRead(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/unread/count")
    public long unreadCount() {
        return messageService.countUnread();
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw);
    }
}
