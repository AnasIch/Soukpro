// Orders of the signed-in supplier: only its own, and the status changes
// it makes (accept, refuse, prepare, ship, deliver, cancel). The merchant
// is told each change in its inbox. Rules: services/rules.js ORDER_ACTIONS.
import { ORDER_STATUSES } from 'data/orderStatuses';
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { appendMessage } from './messageService';
import { addNotification, newId, nowIso, requireSupplier } from './mock/mutations';
import { nextOrderStatus, ORDER_ACTIONS, orderActionsFor } from './rules';
import { getSessionUser } from './session';

/** An order as the supplier sees it: the merchant's contact details and the next possible actions. */
function toSupplierOrder(db, order) {
  const merchant = db.users.find((user) => user.id === order.merchantId);
  return {
    ...order,
    merchant: merchant
      ? { id: merchant.id, name: merchant.name, businessName: merchant.businessName ?? '', phone: merchant.phone ?? '', email: merchant.email, city: order.city }
      : { id: null, deleted: true, name: order.deletedMerchant?.name ?? 'Compte supprimé', businessName: order.deletedMerchant?.businessName ?? 'Compte supprimé', phone: '', email: '', city: order.city },
    lineCount: order.lines.length,
    actions: orderActionsFor(order.status),
  };
}

/** One of the supplier's orders, or not_found (another supplier's order does not exist for it). */
function findOwnOrder(db, supplierId, id) {
  const order = db.orders.find((item) => item.id === id && item.supplierId === supplierId);
  if (!order) throw new ServiceError('not_found', 'Commande introuvable.');
  return order;
}

/** GET /supplier/orders → the supplier's orders, newest first. */
export function listMyOrders() {
  return request({
    path: '/supplier/orders',
    mock: (db) => {
      const { supplier } = requireSupplier(db, getSessionUser());
      return db.orders
        .filter((order) => order.supplierId === supplier.id)
        .map((order) => toSupplierOrder(db, order))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  });
}

/** GET /supplier/orders/:id */
export function getMyOrder(id) {
  return request({
    path: `/supplier/orders/${id}`,
    mock: (db) => {
      const { supplier } = requireSupplier(db, getSessionUser());
      return toSupplierOrder(db, findOwnOrder(db, supplier.id, id));
    },
  });
}

const MERCHANT_MESSAGES = {
  accept: (order, supplier) => `${supplier.name} a accepté votre commande ${order.id}.`,
  refuse: (order, supplier, reason) => `${supplier.name} a refusé votre commande ${order.id}. Motif : ${reason}`,
  prepare: (order, supplier) => `${supplier.name} prépare votre commande ${order.id}.`,
  ship: (order, supplier) => `Votre commande ${order.id} a été expédiée par ${supplier.name}.`,
  deliver: (order, supplier) => `Votre commande ${order.id} de ${supplier.name} est livrée.`,
  cancel: (order, supplier, reason) => `${supplier.name} a annulé votre commande ${order.id}. Motif : ${reason}`,
};

/**
 * PATCH /supplier/orders/:id/status { action, reason } → the updated order.
 * `action`: accept | refuse | prepare | ship | deliver | cancel; `reason`
 * is required to refuse or cancel.
 */
export function updateMyOrderStatus(id, action, { reason } = {}) {
  return request({
    method: 'PATCH',
    path: `/supplier/orders/${id}/status`,
    body: { action, reason },
    mock: () => {
      let result;
      updateDb((db) => {
        const { supplier } = requireSupplier(db, getSessionUser());
        const order = findOwnOrder(db, supplier.id, id);
        const status = nextOrderStatus(order.status, action, { reason });
        const cleanReason = ORDER_ACTIONS[action].needsReason ? reason.trim() : null;
        const updated = {
          ...order,
          status,
          history: [...order.history, { status, at: nowIso(), ...(cleanReason && { reason: cleanReason }) }],
        };
        let next = { ...db, orders: db.orders.map((item) => (item.id === id ? updated : item)) };
        if (db.users.some((user) => user.id === order.merchantId)) {
          next = addNotification(next, {
            recipient: order.merchantId,
            type: 'ORDER_STATUS',
            title: `Commande ${ORDER_STATUSES[status].label.toLowerCase()}`,
            message: MERCHANT_MESSAGES[action](order, supplier, cleanReason),
            orderId: id,
          });
        }
        // A refusal or a cancellation also goes in the order's conversation, so the exchange keeps the reason.
        if (cleanReason) {
          const conversation = next.conversations.find((item) => item.type === 'ORDER' && item.orderId === id) ?? {
            id: newId('conv'),
            type: 'ORDER',
            orderId: id,
            supplierId: order.supplierId,
            merchantId: order.merchantId,
            createdAt: nowIso(),
            messages: [],
            lastReadAt: {},
          };
          const body = `${ORDER_STATUSES[status].label} par ${supplier.name}. Motif : ${cleanReason}`;
          next = appendMessage(next, conversation, { id: newId('msg'), from: 'system', body, at: nowIso() }).db;
        }
        result = toSupplierOrder(next, updated);
        return next;
      });
      return result;
    },
  });
}

/** GET /supplier/orders/pending/count: new orders waiting for an answer (sidebar badge). */
export function countOrdersToHandle() {
  return request({
    path: '/supplier/orders/pending/count',
    mock: (db) => {
      const { supplier } = requireSupplier(db, getSessionUser());
      return db.orders.filter((order) => order.supplierId === supplier.id && order.status === 'PENDING').length;
    },
  });
}
