// Messaging between a supplier and a merchant, inside SoukPro (kept as a
// record in case of a dispute). Two kinds of conversation:
// - ORDER: one per order, opened by the first message of either side
// - INQUIRY: a merchant's question before buying (a supplier, optionally
//   about one of its products)
// The same functions serve both spaces: the signed-in role decides which
// side the caller is on. Admins have no access. Each new message notifies
// the other side (one unread notification per conversation, refreshed).
import { ROLE_KEYS } from 'data/accounts';
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { addNotification, newId, nowIso, requireSupplier } from './mock/mutations';
import { cleanMessageBody } from './rules';
import { getSessionUser } from './session';

const SIDES = { [ROLE_KEYS.supplier]: 'supplier', [ROLE_KEYS.merchant]: 'merchant' };
const other = (side) => (side === 'supplier' ? 'merchant' : 'supplier');

/** Who is calling: { side, account, supplier?, merchant? }. */
function requireParticipant(db) {
  const sessionUser = getSessionUser();
  const account = sessionUser && db.users.find((user) => user.id === sessionUser.id);
  const side = account && SIDES[account.role];
  if (!side) throw new ServiceError('forbidden', 'La messagerie est réservée aux commerçants et aux fournisseurs.');
  if (side === 'supplier') return { side, account, supplier: requireSupplier(db, sessionUser).supplier };
  if (account.status === 'SUSPENDED') throw new ServiceError('forbidden', 'Ce compte est suspendu.');
  return { side, account, merchant: account };
}

const isMine = (conversation, me) =>
  me.side === 'supplier' ? conversation.supplierId === me.supplier.id : conversation.merchantId === me.account.id;

function findOwnConversation(db, me, id) {
  const conversation = db.conversations.find((item) => item.id === id);
  if (!conversation || !isMine(conversation, me)) throw new ServiceError('not_found', 'Conversation introuvable.');
  return conversation;
}

const unreadFor = (conversation, side) => {
  const readAt = conversation.lastReadAt?.[side] ?? '';
  return conversation.messages.filter((message) => message.from !== side && message.at > readAt).length;
};

/** A conversation as one side sees it: the other party, the subject, unread count. */
function toView(db, conversation, side) {
  const merchant = db.users.find((user) => user.id === conversation.merchantId);
  const supplier = db.suppliers.find((item) => item.id === conversation.supplierId);
  const order = conversation.orderId && db.orders.find((item) => item.id === conversation.orderId);
  const product = conversation.productId && db.products.find((item) => item.id === conversation.productId);
  const merchantName = merchant ? merchant.businessName || merchant.name : conversation.deletedMerchant?.businessName ?? 'Compte supprimé';
  const supplierName = supplier ? supplier.name : conversation.deletedSupplier?.name ?? 'Fournisseur supprimé';
  const last = conversation.messages[conversation.messages.length - 1] ?? null;
  return {
    ...conversation,
    counterpart:
      side === 'supplier'
        ? { name: merchantName, detail: merchant ? `${merchant.name} · ${merchant.city}` : '', deleted: !merchant }
        : { name: supplierName, detail: supplier?.city ?? '', deleted: !supplier },
    subject: conversation.type === 'ORDER' ? `Commande ${conversation.orderId}` : product ? `Question sur « ${product.name} »` : 'Question avant achat',
    orderStatus: order?.status ?? null,
    lastMessage: last,
    unreadCount: unreadFor(conversation, side),
    canWrite: Boolean(merchant && supplier),
  };
}

/** GET /messages/conversations → mine, the latest activity first (empty order conversations are left out). */
export function listConversations() {
  return request({
    path: '/messages/conversations',
    mock: (db) => {
      const me = requireParticipant(db);
      return db.conversations
        .filter((conversation) => isMine(conversation, me) && conversation.messages.length > 0)
        .map((conversation) => toView(db, conversation, me.side))
        .sort((a, b) => b.lastMessage.at.localeCompare(a.lastMessage.at));
    },
  });
}

/** GET /messages/conversations/:id */
export function getConversation(id) {
  return request({
    path: `/messages/conversations/${id}`,
    mock: (db) => {
      const me = requireParticipant(db);
      return toView(db, findOwnConversation(db, me, id), me.side);
    },
  });
}

/**
 * GET /messages/orders/:orderId → the order's conversation; before the
 * first message, an empty one without `id` (sendMessage creates it).
 */
export function getOrderConversation(orderId) {
  return request({
    path: `/messages/orders/${orderId}`,
    mock: (db) => {
      const me = requireParticipant(db);
      const order = db.orders.find((item) => item.id === orderId);
      const ownOrder = order && (me.side === 'supplier' ? order.supplierId === me.supplier.id : order.merchantId === me.account.id);
      if (!ownOrder) throw new ServiceError('not_found', 'Commande introuvable.');
      const existing = db.conversations.find((conversation) => conversation.type === 'ORDER' && conversation.orderId === orderId);
      const conversation = existing ?? {
        id: null,
        type: 'ORDER',
        orderId,
        supplierId: order.supplierId,
        merchantId: order.merchantId,
        createdAt: order.createdAt,
        messages: [],
        lastReadAt: {},
        ...(order.deletedMerchant && { deletedMerchant: order.deletedMerchant }),
        ...(order.deletedSupplier && { deletedSupplier: order.deletedSupplier }),
      };
      return toView(db, conversation, me.side);
    },
  });
}

/** Adds `message` to the conversation (creating it from `draft` if needed) and notifies the other side. */
export function appendMessage(db, conversation, message, { notify = true } = {}) {
  const exists = db.conversations.some((item) => item.id === conversation.id);
  const updated = {
    ...conversation,
    messages: [...conversation.messages, message],
    lastReadAt: message.from === 'system' ? conversation.lastReadAt : { ...conversation.lastReadAt, [message.from]: message.at },
  };
  let next = {
    ...db,
    conversations: exists ? db.conversations.map((item) => (item.id === updated.id ? updated : item)) : [...db.conversations, updated],
  };
  if (!notify || message.from === 'system') return { db: next, conversation: updated };

  const recipientSide = other(message.from);
  const recipient =
    recipientSide === 'merchant'
      ? db.users.find((user) => user.id === conversation.merchantId)
      : db.users.find((user) => user.supplierId === conversation.supplierId);
  if (recipient) {
    const sender =
      message.from === 'supplier'
        ? db.suppliers.find((item) => item.id === conversation.supplierId)?.name
        : db.users.find((user) => user.id === conversation.merchantId)?.businessName;
    // One unread notification per conversation: a new message replaces it.
    next = {
      ...next,
      notifications: next.notifications.filter(
        (item) => !(item.recipient === recipient.id && item.type === 'MESSAGE' && item.conversationId === updated.id && !item.read)
      ),
    };
    next = addNotification(next, {
      recipient: recipient.id,
      type: 'MESSAGE',
      title: `Message de ${sender ?? 'votre contact'}`,
      message: message.body.length > 90 ? `${message.body.slice(0, 89)}…` : message.body,
      conversationId: updated.id,
      ...(updated.orderId && { orderId: updated.orderId }),
    });
  }
  return { db: next, conversation: updated };
}

/**
 * POST /messages { conversationId | orderId, body } → the conversation.
 * Writing on an order with no conversation yet opens it.
 */
export function sendMessage({ conversationId, orderId, body }) {
  return request({
    method: 'POST',
    path: '/messages',
    body: { conversationId, orderId, body },
    mock: () => {
      let result;
      updateDb((db) => {
        const me = requireParticipant(db);
        const text = cleanMessageBody(body);
        let conversation;
        if (conversationId) {
          conversation = findOwnConversation(db, me, conversationId);
        } else {
          const order = db.orders.find((item) => item.id === orderId);
          const ownOrder = order && (me.side === 'supplier' ? order.supplierId === me.supplier.id : order.merchantId === me.account.id);
          if (!ownOrder) throw new ServiceError('not_found', 'Commande introuvable.');
          conversation = db.conversations.find((item) => item.type === 'ORDER' && item.orderId === orderId) ?? {
            id: newId('conv'),
            type: 'ORDER',
            orderId,
            supplierId: order.supplierId,
            merchantId: order.merchantId,
            createdAt: nowIso(),
            messages: [],
            lastReadAt: {},
          };
        }
        const view = toView(db, conversation, me.side);
        if (!view.canWrite) throw new ServiceError('forbidden', `${view.counterpart.name} n’est plus sur SoukPro : vous ne pouvez plus lui écrire.`);
        const message = { id: newId('msg'), from: me.side, authorId: me.account.id, body: text, at: nowIso() };
        const { db: next, conversation: saved } = appendMessage(db, conversation, message);
        result = toView(next, saved, me.side);
        return next;
      });
      return result;
    },
  });
}

/** POST /messages/inquiries { supplierId, productId?, body }: a merchant asks a supplier before buying. */
export function startInquiry({ supplierId, productId, body }) {
  return request({
    method: 'POST',
    path: '/messages/inquiries',
    body: { supplierId, productId, body },
    mock: () => {
      let result;
      updateDb((db) => {
        const me = requireParticipant(db);
        if (me.side !== 'merchant') throw new ServiceError('forbidden', 'Seul un commerçant peut contacter un fournisseur.');
        const supplier = db.suppliers.find((item) => item.id === supplierId && item.status === 'APPROVED');
        if (!supplier) throw new ServiceError('not_found', 'Fournisseur introuvable.');
        if (productId && !db.products.some((product) => product.id === productId && product.supplierId === supplierId)) {
          throw new ServiceError('not_found', 'Produit introuvable.');
        }
        const text = cleanMessageBody(body);
        // The same question thread is reused (same supplier, same product).
        const conversation = db.conversations.find(
          (item) => item.type === 'INQUIRY' && item.merchantId === me.account.id && item.supplierId === supplierId && (item.productId ?? null) === (productId ?? null)
        ) ?? {
          id: newId('conv'),
          type: 'INQUIRY',
          supplierId,
          merchantId: me.account.id,
          productId: productId ?? null,
          createdAt: nowIso(),
          messages: [],
          lastReadAt: {},
        };
        const message = { id: newId('msg'), from: 'merchant', authorId: me.account.id, body: text, at: nowIso() };
        const { db: next, conversation: saved } = appendMessage(db, conversation, message);
        result = toView(next, saved, 'merchant');
        return next;
      });
      return result;
    },
  });
}

/** PATCH /messages/conversations/:id/read: everything in it is read (and its message notifications). */
export function markConversationRead(id) {
  return request({
    method: 'PATCH',
    path: `/messages/conversations/${id}/read`,
    mock: (current) => {
      // Nothing unread: no write, so the screens that called it do not refresh in a loop.
      const me = requireParticipant(current);
      if (!unreadFor(findOwnConversation(current, me, id), me.side)) return;
      updateDb((db) => {
        return {
          ...db,
          conversations: db.conversations.map((item) =>
            item.id === id ? { ...item, lastReadAt: { ...item.lastReadAt, [me.side]: nowIso() } } : item
          ),
          notifications: db.notifications.map((item) =>
            item.recipient === me.account.id && item.type === 'MESSAGE' && item.conversationId === id ? { ...item, read: true } : item
          ),
        };
      });
    },
  });
}

/** GET /messages/unread/count: conversations with unread messages (sidebar badge). */
export function countUnreadConversations() {
  return request({
    path: '/messages/unread/count',
    mock: (db) => {
      const me = requireParticipant(db);
      return db.conversations.filter((conversation) => isMine(conversation, me) && unreadFor(conversation, me.side) > 0).length;
    },
  });
}
