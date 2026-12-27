package ma.soukpro.api.controller;

import java.util.Map;
import ma.soukpro.api.service.ContactService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> send(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = contactService.send(
                str(body.get("name")),
                str(body.get("email")),
                str(body.get("phone")),
                str(body.get("profile")),
                str(body.get("subject")),
                str(body.get("orderId")),
                str(body.get("message")));
        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw);
    }
}
