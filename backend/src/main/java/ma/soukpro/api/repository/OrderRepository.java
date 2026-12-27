package ma.soukpro.api.repository;

import java.util.List;
import java.util.Optional;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<Order, String> {
    List<Order> findAllByOrderByCreatedAtDesc();
    List<Order> findBySupplierIdOrderByCreatedAtDesc(String supplierId);
    List<Order> findByMerchantIdOrderByCreatedAtDesc(String merchantId);
    Optional<Order> findByIdAndSupplierId(String id, String supplierId);
    Optional<Order> findByIdAndMerchantId(String id, String merchantId);
    List<Order> findBySupplierId(String supplierId);
    List<Order> findByMerchantId(String merchantId);
    long countBySupplierIdAndStatus(String supplierId, OrderStatus status);
    long countByMerchantIdAndStatusIn(String merchantId, List<OrderStatus> statuses);
}
