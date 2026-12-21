// Orders of the signed-in merchant: only its own. It follows each one,
// cancels it on its own while the supplier has not answered (afterwards it
// writes to the supplier), and orders the same products again.
import { ORDER_STATUS_GROUPS } from 'data/orderStatuses';
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { appendMessage } from './messageService';
import { addNotification, newId, nowIso, requireMerchant } from './mock/mutations';
import { canMerchantCancel, cartLineIssue, ORDER_NOTE_MAX } from './rules';
import { getSessionUser } from './session';

const OPEN_STATUSES = [...ORDER_STATUS_GROUPS.pending, ...ORDER_STATUS_GROUPS.inProgress];

/** An order as the merchant sees it: the supplier's contact details and what it can do. */
function toMerchantOrder(db, order) {
  const supplier = db.suppliers.find((item) => item.id === order.supplierId);
  return {
    ...order,
    supplier: supplier
      ? { id: supplier.id, name: supplier.name, city: supplier.city ?? '', phone: supplier.phone ?? '', responseTime: supplier.responseTime ?? '', public: supplier.status === 'APPROVED' }
      : { id: null, deleted: true, name: order.deletedSupplier?.name ?? 'Fournisseur supprimé', city: order.deletedSupplier?.city ?? '', phone: '', public: false },
    lineCount: order.lines.length,
    canCancel: canMerchantCancel(order.status),
  };
}

function findOwnOrder(db, merchantId, id) {
  const order = db.orders.find((item) => item.id === id && item.merchantId === merchantId);
  if (!order) throw new ServiceError('not_found', 'Commande introuvable.');
  return order;
}

/** GET /merchant/orders → the merchant's orders, newest first. */
export function listMyOrders() {
  return request({
    path: '/merchant/orders',
    mock: (db) => {
      const merchant = requireMerchant(db, getSessionUser());
      return db.orders
        .filter((order) => order.merchantId === merchant.id)
        .map((order) => toMerchantOrder(db, order))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  });
}

/** GET /merchant/orders/:id (another merchant's order does not exist for it). */
export function getMyOrder(id) {
  return request({
    path: `/merchant/orders/${id}`,
    mock: (db) => {
      const merchant = requireMerchant(db, getSessionUser());
      return toMerchantOrder(db, findOwnOrder(db, merchant.id, id));
    },
  });
}

/**
 * POST /merchant/orders/:id/cancel { reason } → the cancelled order.
 * Only while PENDING; the reason is optional. The supplier is notified and
 * the cancellation is written in the order's conversation.
 */
export function cancelMyOrder(id, { reason } = {}) {
  return request({
    method: 'POST',
    path: `/merchant/orders/${id}/cancel`,
    body: { reason },
    mock: () => {
      let result;
      updateDb((db) => {
        const merchant = requireMerchant(db, getSessionUser());
        const order = findOwnOrder(db, merchant.id, id);
        if (!canMerchantCancel(order.status)) {
          throw new ServiceError(
            'invalid_transition',
            'Le fournisseur a déjà répondu à cette commande : écrivez-lui pour l’annuler.'
          );
        }
        const cleanReason = String(reason ?? '').trim();
        if (cleanReason.length > ORDER_NOTE_MAX) throw new ServiceError('validation', `Le motif ne doit pas dépasser ${ORDER_NOTE_MAX} caractères.`);
        const at = nowIso();
        const updated = {
          ...order,
          status: 'CANCELLED',
          cancelledBy: 'merchant',
          history: [...order.history, { status: 'CANCELLED', at, by: 'merchant', ...(cleanReason && { reason: cleanReason }) }],
        };
        let next = { ...db, orders: db.orders.map((item) => (item.id === id ? updated : item)) };
        const buyer = merchant.businessName ?? merchant.name;
        const supplierAccount = db.users.find((user) => user.supplierId === order.supplierId);
        if (supplierAccount) {
          next = addNotification(next, {
            recipient: supplierAccount.id,
            type: 'ORDER_STATUS',
            title: 'Commande annulée par le commerçant',
            message: `${buyer} a annulé la commande ${id}.${cleanReason ? ` Motif : ${cleanReason}` : ''}`,
            orderId: id,
          });
        }
        const conversation = next.conversations.find((item) => item.type === 'ORDER' && item.orderId === id) ?? {
          id: newId('conv'),
          type: 'ORDER',
          orderId: id,
          supplierId: order.supplierId,
          merchantId: order.merchantId,
          createdAt: at,
          messages: [],
          lastReadAt: {},
        };
        const body = `Annulée par ${buyer}.${cleanReason ? ` Motif : ${cleanReason}` : ''}`;
        next = appendMessage(next, conversation, { id: newId('msg'), from: 'system', body, at }).db;
        result = toMerchantOrder(next, updated);
        return next;
      });
      return result;
    },
  });
}

/**
 * GET /merchant/orders/:id/reorder → { items: [{ productId, quantity }], skipped: [{ name, reason }] }:
 * the order's products still on sale, at least at their current minimum,
 * ready to add to the cart (at today's prices).
 */
export function getReorderItems(id) {
  return request({
    path: `/merchant/orders/${id}/reorder`,
    mock: (db) => {
      const merchant = requireMerchant(db, getSessionUser());
      const order = findOwnOrder(db, merchant.id, id);
      const items = [];
      const skipped = [];
      order.lines.forEach((line) => {
        const product = db.products.find((item) => item.id === line.productId);
        const supplier = product && db.suppliers.find((item) => item.id === product.supplierId);
        const quantity = product ? Math.max(line.quantity, product.minQuantity) : line.quantity;
        const issue = cartLineIssue(product, supplier, quantity);
        if (issue) skipped.push({ name: line.productName, reason: issue.message });
        else items.push({ productId: line.productId, quantity });
      });
      return { items, skipped };
    },
  });
}

/** GET /merchant/orders/open/count: orders still on their way (pending or in progress). */
export function countMyOpenOrders() {
  return request({
    path: '/merchant/orders/open/count',
    mock: (db) => {
      const merchant = requireMerchant(db, getSessionUser());
      return db.orders.filter((order) => order.merchantId === merchant.id && OPEN_STATUSES.includes(order.status)).length;
    },
  });
}
