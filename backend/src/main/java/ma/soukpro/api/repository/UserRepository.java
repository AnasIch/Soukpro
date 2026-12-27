package ma.soukpro.api.repository;

import java.util.List;
import java.util.Optional;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByEmailIgnoreCase(String email);
    Optional<User> findByUsernameIgnoreCase(String username);
    Optional<User> findBySupplierId(String supplierId);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, String id);
    List<User> findByRole(Role role);
    List<User> findAllByOrderByCreatedAtDesc();
}
