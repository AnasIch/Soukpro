package ma.soukpro.api.service;

import java.time.Instant;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import ma.soukpro.api.entity.Conversation;
import ma.soukpro.api.entity.Message;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.entity.Product;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.ConversationType;
import ma.soukpro.api.enums.MessageSenderType;
import ma.soukpro.api.enums.SupplierStatus;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.ConversationRepository;
import ma.soukpro.api.repository.OrderRepository;
import ma.soukpro.api.repository.ProductRepository;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import ma.soukpro.api.security.CurrentUserService;
import ma.soukpro.api.security.CurrentUserService.ParticipantContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MessageService {

    private final CurrentUserService currentUserService;
    private final ConversationRepository conversationRepository;
    private final OrderRepository orderRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public MessageService(CurrentUserService currentUserService, ConversationRepository conversationRepository,
                          OrderRepository orderRepository, SupplierRepository supplierRepository,
                          ProductRepository productRepository, UserRepository userRepository,
                          NotificationService notificationService) {
        this.currentUserService = currentUserService;
        this.conversationRepository = conversationRepository;
        this.orderRepository = orderRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listMyConversations() {
        ParticipantContext me = currentUserService.requireParticipant();
        List<Conversation> conversations = "supplier".equals(me.side())
                ? conversationRepository.findBySupplierId(me.supplier().getId())
                : conversationRepository.findByMerchantId(me.account().getId());

        return conversations.stream()
                .filter(c -> !c.getMessages().isEmpty())
                .map(c -> toView(c, me.side()))
                .sorted(Comparator.comparing(m -> {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> last = (Map<String, Object>) m.get("lastMessage");
                    return last == null ? "" : String.valueOf(last.get("at"));
                }, Comparator.reverseOrder()))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getConversation(String id) {
        ParticipantContext me = currentUserService.requireParticipant();
        Conversation conv = findOwnConversation(me, id);
        return toView(conv, me.side());
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getOrderConversation(String orderId) {
        ParticipantContext me = currentUserService.requireParticipant();
        Order order = findOwnOrder(me, orderId);
        Conversation existing = conversationRepository.findByTypeAndOrderId(ConversationType.ORDER, orderId).orElse(null);
        if (existing != null) {
            return toView(existing, me.side());
        }
        Conversation draft = new Conversation(null, ConversationType.ORDER, orderId,
                order.getSupplierId(), order.getMerchantId(), null, order.getCreatedAt());
        if (order.getDeletedMerchantName() != null) {
            draft.freezeDeletedMerchant(order.getDeletedMerchantName(), order.getDeletedMerchantBusinessName());
        }
        if (order.getDeletedSupplierName() != null) {
            draft.freezeDeletedSupplier(order.getDeletedSupplierName(), order.getDeletedSupplierCity());
        }
        return toView(draft, me.side());
    }

    @Transactional
    public Map<String, Object> sendMessage(String conversationId, String orderId, String bodyRaw) {
        ParticipantContext me = currentUserService.requireParticipant();
        String text = ValidationHelper.cleanMessageBody(bodyRaw);
        Conversation conv;
        if (conversationId != null && !conversationId.isBlank()) {
            conv = findOwnConversation(me, conversationId);
        } else {
            Order order = findOwnOrder(me, orderId);
            conv = conversationRepository.findByTypeAndOrderId(ConversationType.ORDER, orderId)
                    .orElseGet(() -> conversationRepository.save(new Conversation(
                            ValidationHelper.newId("conv"),
                            ConversationType.ORDER,
                            orderId,
                            order.getSupplierId(),
                            order.getMerchantId(),
                            null,
                            Instant.now())));
        }

        Map<String, Object> viewCheck = toView(conv, me.side());
        if (!Boolean.TRUE.equals(viewCheck.get("canWrite"))) {
            @SuppressWarnings("unchecked")
            Map<String, Object> counterpart = (Map<String, Object>) viewCheck.get("counterpart");
            throw ApiException.forbidden(counterpart.get("name") + " n’est plus sur SoukPro : vous ne pouvez plus lui écrire.");
        }

        MessageSenderType senderType = "supplier".equals(me.side()) ? MessageSenderType.SUPPLIER : MessageSenderType.MERCHANT;
        appendMessage(conv, senderType, me.account().getId(), text, true);
        return toView(conv, me.side());
    }

    @Transactional
    public Map<String, Object> startInquiry(String supplierId, String productId, String bodyRaw) {
        ParticipantContext me = currentUserService.requireParticipant();
        if (!"merchant".equals(me.side())) {
            throw ApiException.forbidden("Seul un commerçant peut contacter un fournisseur.");
        }
        Supplier supplier = supplierRepository.findById(supplierId)
                .filter(s -> s.getStatus() == SupplierStatus.APPROVED)
                .orElseThrow(() -> ApiException.notFound("Fournisseur introuvable."));
        String cleanProductId = (productId == null || productId.isBlank()) ? null : productId.trim();
        if (cleanProductId != null && productRepository.findByIdAndSupplierId(cleanProductId, supplier.getId()).isEmpty()) {
            throw ApiException.notFound("Produit introuvable.");
        }
        String text = ValidationHelper.cleanMessageBody(bodyRaw);

        Conversation conv = conversationRepository
                .findByTypeAndMerchantIdAndSupplierId(ConversationType.INQUIRY, me.account().getId(), supplierId)
                .stream()
                .filter(c -> (c.getProductId() == null && cleanProductId == null)
                        || (c.getProductId() != null && c.getProductId().equals(cleanProductId)))
                .findFirst()
                .orElseGet(() -> conversationRepository.save(new Conversation(
                        ValidationHelper.newId("conv"),
                        ConversationType.INQUIRY,
                        null,
                        supplierId,
                        me.account().getId(),
                        cleanProductId,
                        Instant.now())));

        appendMessage(conv, MessageSenderType.MERCHANT, me.account().getId(), text, true);
        return toView(conv, "merchant");
    }

    @Transactional
    public void addSystemMessageForOrder(Order order, String body) {
        Conversation conv = conversationRepository.findByTypeAndOrderId(ConversationType.ORDER, order.getId())
                .orElseGet(() -> conversationRepository.save(new Conversation(
                        ValidationHelper.newId("conv"),
                        ConversationType.ORDER,
                        order.getId(),
                        order.getSupplierId(),
                        order.getMerchantId(),
                        null,
                        Instant.now())));
        appendMessage(conv, MessageSenderType.SYSTEM, null, body, false);
    }

    @Transactional
    public void markRead(String id) {
        ParticipantContext me = currentUserService.requireParticipant();
        Conversation conv = findOwnConversation(me, id);
        if (unreadCount(conv, me.side()) == 0) {
            return;
        }
        Instant now = Instant.now();
        if ("supplier".equals(me.side())) {
            conv.setLastReadSupplierAt(now);
        } else {
            conv.setLastReadMerchantAt(now);
        }
        conversationRepository.save(conv);
        notificationService.markConversationNotificationsRead(me.account().getId(), id);
    }

    @Transactional(readOnly = true)
    public long countUnread() {
        ParticipantContext me = currentUserService.requireParticipant();
        List<Conversation> conversations = "supplier".equals(me.side())
                ? conversationRepository.findBySupplierId(me.supplier().getId())
                : conversationRepository.findByMerchantId(me.account().getId());
        return conversations.stream().filter(c -> unreadCount(c, me.side()) > 0).count();
    }

    private void appendMessage(Conversation conv, MessageSenderType from, String authorId, String body, boolean notify) {
        Instant now = Instant.now();
        Message message = new Message(ValidationHelper.newId("msg"), conv, from, authorId, body, now);
        conv.addMessage(message);
        if (from == MessageSenderType.SUPPLIER) {
            conv.setLastReadSupplierAt(now);
        } else if (from == MessageSenderType.MERCHANT) {
            conv.setLastReadMerchantAt(now);
        }
        conversationRepository.save(conv);

        if (!notify || from == MessageSenderType.SYSTEM) return;

        User recipient = from == MessageSenderType.SUPPLIER
                ? userRepository.findById(conv.getMerchantId()).orElse(null)
                : userRepository.findBySupplierId(conv.getSupplierId()).orElse(null);
        if (recipient == null) return;

        String senderName = from == MessageSenderType.SUPPLIER
                ? supplierRepository.findById(conv.getSupplierId()).map(Supplier::getName).orElse("votre contact")
                : userRepository.findById(conv.getMerchantId()).map(User::getBusinessName).orElse("votre contact");
        String preview = body.length() > 90 ? body.substring(0, 89) + "…" : body;
        notificationService.replaceUnreadMessageNotification(
                recipient.getId(),
                "Message de " + (senderName == null ? "votre contact" : senderName),
                preview,
                conv.getId(),
                conv.getOrderId());
    }

    private Conversation findOwnConversation(ParticipantContext me, String id) {
        Conversation conv = conversationRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Conversation introuvable."));
        boolean mine = "supplier".equals(me.side())
                ? conv.getSupplierId().equals(me.supplier().getId())
                : conv.getMerchantId().equals(me.account().getId());
        if (!mine) {
            throw ApiException.notFound("Conversation introuvable.");
        }
        return conv;
    }

    private Order findOwnOrder(ParticipantContext me, String orderId) {
        if (orderId == null || orderId.isBlank()) {
            throw ApiException.notFound("Commande introuvable.");
        }
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> ApiException.notFound("Commande introuvable."));
        boolean mine = "supplier".equals(me.side())
                ? order.getSupplierId().equals(me.supplier().getId())
                : order.getMerchantId().equals(me.account().getId());
        if (!mine) {
            throw ApiException.notFound("Commande introuvable.");
        }
        return order;
    }

    private int unreadCount(Conversation conv, String side) {
        Instant readAt = "supplier".equals(side) ? conv.getLastReadSupplierAt() : conv.getLastReadMerchantAt();
        String sideValue = side;
        return (int) conv.getMessages().stream()
                .filter(m -> !sideValue.equals(m.getFrom().getValue())
                        && (readAt == null || m.getAt().isAfter(readAt)))
                .count();
    }

    private Map<String, Object> toView(Conversation conv, String side) {
        User merchant = userRepository.findById(conv.getMerchantId()).orElse(null);
        Supplier supplier = supplierRepository.findById(conv.getSupplierId()).orElse(null);
        Order order = conv.getOrderId() == null ? null : orderRepository.findById(conv.getOrderId()).orElse(null);
        Product product = conv.getProductId() == null ? null : productRepository.findById(conv.getProductId()).orElse(null);

        String merchantName = merchant != null
                ? (merchant.getBusinessName() != null && !merchant.getBusinessName().isBlank() ? merchant.getBusinessName() : merchant.getName())
                : (conv.getDeletedMerchantBusinessName() != null ? conv.getDeletedMerchantBusinessName() : "Compte supprimé");
        String supplierName = supplier != null
                ? supplier.getName()
                : (conv.getDeletedSupplierName() != null ? conv.getDeletedSupplierName() : "Fournisseur supprimé");

        String subject = conv.getType() == ConversationType.ORDER
                ? "Commande " + conv.getOrderId()
                : (product != null ? "Question sur « " + product.getName() + " »" : "Question avant achat");

        List<Map<String, Object>> messageMaps = conv.getMessages().stream().map(m -> {
            Map<String, Object> mm = new LinkedHashMap<>();
            mm.put("id", m.getId());
            mm.put("from", m.getFrom().getValue());
            if (m.getAuthorId() != null) mm.put("authorId", m.getAuthorId());
            mm.put("body", m.getBody());
            mm.put("at", m.getAt().toString());
            return mm;
        }).toList();

        Map<String, Object> lastMessage = messageMaps.isEmpty() ? null : messageMaps.get(messageMaps.size() - 1);

        Map<String, Object> counterpart = new LinkedHashMap<>();
        if ("supplier".equals(side)) {
            counterpart.put("name", merchantName);
            counterpart.put("detail", merchant != null ? merchant.getName() + " · " + merchant.getCity() : "");
            counterpart.put("deleted", merchant == null);
        } else {
            counterpart.put("name", supplierName);
            counterpart.put("detail", supplier != null && supplier.getCity() != null ? supplier.getCity() : "");
            counterpart.put("deleted", supplier == null);
        }

        Map<String, Object> view = new LinkedHashMap<>();
        view.put("id", conv.getId());
        view.put("type", conv.getType().name());
        if (conv.getOrderId() != null) view.put("orderId", conv.getOrderId());
        view.put("supplierId", conv.getSupplierId());
        view.put("merchantId", conv.getMerchantId());
        if (conv.getProductId() != null) view.put("productId", conv.getProductId());
        view.put("createdAt", conv.getCreatedAt().toString());
        view.put("messages", messageMaps);
        view.put("counterpart", counterpart);
        view.put("subject", subject);
        view.put("orderStatus", order == null ? null : order.getStatus().name());
        view.put("lastMessage", lastMessage);
        view.put("unreadCount", unreadCount(conv, side));
        view.put("canWrite", merchant != null && supplier != null);
        return view;
    }
}
