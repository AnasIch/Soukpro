package ma.soukpro.api.repository;

import java.util.List;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.enums.SupplierStatus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SupplierRepository extends JpaRepository<Supplier, String> {
    List<Supplier> findAllByOrderByCreatedAtDesc();
    List<Supplier> findByStatus(SupplierStatus status);
    long countByStatus(SupplierStatus status);
}
