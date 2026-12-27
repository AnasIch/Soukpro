package ma.soukpro.api.repository;

import java.util.Optional;
import ma.soukpro.api.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByClientId(String clientId);
}
