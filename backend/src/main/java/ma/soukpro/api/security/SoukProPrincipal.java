package ma.soukpro.api.security;

import java.util.List;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.Role;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

/** Authenticated principal holding the SoukPro user id and role. */
public class SoukProPrincipal implements UserDetails {

    private final String userId;
    private final String email;
    private final String passwordHash;
    private final Role role;

    public SoukProPrincipal(String userId, String email, String passwordHash, Role role) {
        this.userId = userId;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
    }

    public static SoukProPrincipal from(User user) {
        return new SoukProPrincipal(user.getId(), user.getEmail(), user.getPasswordHash(), user.getRole());
    }

    public String getUserId() {
        return userId;
    }

    public Role getRole() {
        return role;
    }

    @Override
    public List<GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() {
        return passwordHash;
    }

    @Override
    public String getUsername() {
        return email;
    }
}
