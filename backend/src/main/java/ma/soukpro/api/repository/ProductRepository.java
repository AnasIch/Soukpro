package ma.soukpro.api.repository;

import java.util.List;
import java.util.Optional;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.enums.ProductStatus;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, String> {
    List<Product> findBySupplierIdOrderByCreatedAtDesc(String supplierId);
    Optional<Product> findByIdAndSupplierId(String id, String supplierId);
    List<Product> findBySupplierId(String supplierId);
    List<Product> findByCategory(String category);
    List<Product> findByStatus(ProductStatus status);
    boolean existsByCategory(String category);
    long countByCategory(String category);
    long countByStatus(ProductStatus status);
    void deleteBySupplierId(String supplierId);
}
