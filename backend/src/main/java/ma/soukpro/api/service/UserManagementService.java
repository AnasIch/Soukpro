package ma.soukpro.api.service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import ma.soukpro.api.entity.Conversation;
import ma.soukpro.api.entity.Order;
import ma.soukpro.api.entity.StatusHistoryEntry;
import ma.soukpro.api.entity.Supplier;
import ma.soukpro.api.entity.User;
import ma.soukpro.api.enums.AccountStatus;
import ma.soukpro.api.enums.Role;
import ma.soukpro.api.exception.ApiException;
import ma.soukpro.api.repository.ConversationRepository;
import ma.soukpro.api.repository.NotificationRepository;
import ma.soukpro.api.repository.OrderRepository;
import ma.soukpro.api.repository.ProductRepository;
import ma.soukpro.api.repository.SupplierRepository;
import ma.soukpro.api.repository.UserRepository;
import ma.soukpro.api.security.CurrentUserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserManagementService {

    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final ConversationRepository conversationRepository;
    private final NotificationRepository notificationRepository;
    private final SupplierManagementService supplierManagementService;
    private final DtoMapper mapper;

    public UserManagementService(CurrentUserService currentUserService, UserRepository userRepository,
                                 SupplierRepository supplierRepository, ProductRepository productRepository,
                                 OrderRepository orderRepository, ConversationRepository conversationRepository,
                                 NotificationRepository notificationRepository,
                                 SupplierManagementService supplierManagementService, DtoMapper mapper) {
        this.currentUserService = currentUserService;
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.conversationRepository = conversationRepository;
        this.notificationRepository = notificationRepository;
        this.supplierManagementService = supplierManagementService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> listForAdmin() {
        currentUserService.requireAdmin();
        Map<String, Supplier> supplierById = supplierRepository.findAll().stream()
                .collect(Collectors.toMap(Supplier::getId, s -> s));
        List<Order> allOrders = orderRepository.findAll();
        return userRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(u -> withStats(u, u.getSupplierId() == null ? null : supplierById.get(u.getSupplierId()), allOrders))
                .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getForAdmin(String id) {
        currentUserService.requireAdmin();
        User user = findOrThrow(id);
        Supplier supplier = user.getSupplierId() == null ? null
                : supplierRepository.findById(user.getSupplierId()).orElse(null);
        List<Order> orders = user.getRole() == Role.MERCHANT ? orderRepository.findByMerchantId(id) : List.of();
        return withStats(user, supplier, orders);
    }

    @Transactional
    public Map<String, Object> suspend(String id) {
        return setStatus(id, AccountStatus.SUSPENDED);
    }

    @Transactional
    public Map<String, Object> reactivate(String id) {
        return setStatus(id, AccountStatus.ACTIVE);
    }

    @Transactional
    public Map<String, Object> delete(String id) {
        User actor = currentUserService.requireAdmin();
        User target = findOrThrow(id);
        String block = BusinessRules.deletionBlockReason(actor, target);
        if (!block.isEmpty()) {
            throw ApiException.forbidden(block);
        }
        String supplierId = target.getRole() == Role.SUPPLIER ? target.getSupplierId() : null;
        Supplier supplier = supplierId == null ? null : supplierRepository.findById(supplierId).orElse(null);
        Map<String, Object> removed = withStats(target, supplier,
                target.getRole() == Role.MERCHANT ? orderRepository.findByMerchantId(id) : List.of());

        // Freeze names on orders & conversations so history and revenue remain intact.
        if (target.getRole() == Role.MERCHANT) {
            List<Order> orders = orderRepository.findByMerchantId(id);
            for (Order o : orders) {
                o.freezeDeletedMerchant(target.getName(), target.getBusinessName() == null ? "" : target.getBusinessName());
            }
            orderRepository.saveAll(orders);

            List<Conversation> conversations = conversationRepository.findByMerchantId(id);
            for (Conversation c : conversations) {
                c.freezeDeletedMerchant(target.getName(), target.getBusinessName() == null ? "" : target.getBusinessName());
            }
            conversationRepository.saveAll(conversations);
        }

        if (supplier != null) {
            List<Order> orders = orderRepository.findBySupplierId(supplierId);
            for (Order o : orders) {
                o.freezeDeletedSupplier(supplier.getName(), supplier.getCity() == null ? "" : supplier.getCity());
            }
            orderRepository.saveAll(orders);

            List<Conversation> conversations = conversationRepository.findBySupplierId(supplierId);
            for (Conversation c : conversations) {
                c.freezeDeletedSupplier(supplier.getName(), supplier.getCity() == null ? "" : supplier.getCity());
            }
            conversationRepository.saveAll(conversations);

            productRepository.deleteBySupplierId(supplierId);
            notificationRepository.deleteBySupplierId(supplierId);
            supplierRepository.delete(supplier);
        }

        notificationRepository.deleteByRecipient(id);
        userRepository.delete(target);
        return removed;
    }

    private Map<String, Object> setStatus(String id, AccountStatus nextStatus) {
        User actor = currentUserService.requireAdmin();
        User target = findOrThrow(id);
        if (nextStatus == AccountStatus.SUSPENDED) {
            String block = BusinessRules.suspensionBlockReason(actor, target);
            if (!block.isEmpty()) {
                throw ApiException.forbidden(block);
            }
        }
        Supplier supplier = null;
        if (target.getRole() == Role.SUPPLIER && target.getSupplierId() != null) {
            supplier = supplierManagementService.applySupplierAction(
                    target.getSupplierId(),
                    nextStatus == AccountStatus.SUSPENDED ? "suspend" : "reactivate",
                    null);
        } else {
            if (target.getStatus() == nextStatus) {
                throw ApiException.conflict("invalid_transition",
                        nextStatus == AccountStatus.SUSPENDED ? "Ce compte est déjà suspendu." : "Ce compte est déjà actif.");
            }
            target.setStatus(nextStatus);
            target.addHistory(new StatusHistoryEntry(nextStatus.name(), Instant.now(), null, actor.getId()));
            userRepository.save(target);
        }
        List<Order> orders = target.getRole() == Role.MERCHANT ? orderRepository.findByMerchantId(id) : List.of();
        return withStats(target, supplier, orders);
    }

    private User findOrThrow(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("Compte introuvable."));
    }

    private Map<String, Object> withStats(User user, Supplier supplier, List<Order> orders) {
        Map<String, Object> map = mapper.toPublicUser(user, supplier);
        long orderCount = user.getRole() == Role.MERCHANT
                ? orders.stream().filter(o -> user.getId().equals(o.getMerchantId())).count()
                : 0;
        map.put("orderCount", orderCount);
        return map;
    }
}
