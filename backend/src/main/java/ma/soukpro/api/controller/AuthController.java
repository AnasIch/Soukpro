package ma.soukpro.api.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Map;
import ma.soukpro.api.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, Object> body,
                                     HttpServletRequest request, HttpServletResponse response) {
        String identifier = str(body.get("identifier"));
        if (identifier.isEmpty()) identifier = str(body.get("email"));
        String password = body.get("password") == null ? "" : String.valueOf(body.get("password"));
        return authService.login(identifier, password, request, response);
    }

    @PostMapping("/register")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, Object>> register(@RequestBody Map<String, Object> body) {
        String role = str(body.get("role"));
        Object rawValues = body.get("values");
        Map<String, Object> values = rawValues instanceof Map<?, ?> map
                ? (Map<String, Object>) map
                : body;
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(role, values));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        authService.logout(request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/password-reset")
    public Map<String, Object> requestPasswordReset() {
        // Always succeeds so it never reveals which emails exist.
        return Map.of("sent", true);
    }

    private String str(Object raw) {
        return raw == null ? "" : String.valueOf(raw).trim();
    }
}
