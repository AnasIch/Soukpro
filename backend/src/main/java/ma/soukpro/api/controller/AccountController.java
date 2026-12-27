package ma.soukpro.api.controller;

import java.util.Map;
import ma.soukpro.api.service.AccountService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/me")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @GetMapping
    public Map<String, Object> me() {
        return accountService.getMyAccount();
    }

    @PatchMapping
    public Map<String, Object> updateProfile(@RequestBody Map<String, Object> body) {
        return accountService.updateMyProfile(str(body.get("name")), str(body.get("email")), str(body.get("phone")));
    }

    @PostMapping("/password")
    public ResponseEntity<Void> changePassword(@RequestBody Map<String, Object> body) {
        String current = body.get("currentPassword") == null ? null : String.valueOf(body.get("currentPassword"));
        String next = body.get("newPassword") == null ? null : String.valueOf(body.get("newPassword"));
        accountService.changeMyPassword(current, next);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/delivery")
    public Map<String, Object> updateDelivery(@RequestBody Map<String, Object> body) {
        return accountService.updateMyDelivery(str(body.get("address")), str(body.get("city")), str(body.get("phone")));
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw);
    }
}
