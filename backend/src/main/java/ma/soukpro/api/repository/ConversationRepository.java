package ma.soukpro.api.repository;

import java.util.List;
import java.util.Optional;
import ma.soukpro.api.entity.Conversation;
import ma.soukpro.api.enums.ConversationType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConversationRepository extends JpaRepository<Conversation, String> {
    List<Conversation> findBySupplierId(String supplierId);
    List<Conversation> findByMerchantId(String merchantId);
    Optional<Conversation> findByTypeAndOrderId(ConversationType type, String orderId);
    List<Conversation> findByTypeAndMerchantIdAndSupplierId(ConversationType type, String merchantId, String supplierId);
}
