import {
  countUnreadConversations,
  getConversation,
  getOrderConversation,
  listConversations,
  markConversationRead,
  sendMessage,
  startInquiry,
} from './messageService';
import { getDb, resetDb } from './mock/db';
import { listNotifications } from './notificationService';
import { updateMyOrderStatus } from './supplierOrderService';
import { deleteUser } from './userService';
import { clearSession, saveSession } from './session';

const NOW = new Date('2026-12-20T10:00:00');
const SUPPLIER_ID = 'derb-omar-distribution';

const signInAs = (id) => {
  const user = getDb().users.find((candidate) => candidate.id === id);
  saveSession({ user: { id: user.id, role: user.role, name: user.name } }, true);
};
const supplierAccount = (supplierId = SUPPLIER_ID) => getDb().users.find((user) => user.supplierId === supplierId).id;

beforeEach(() => {
  resetDb(NOW);
  signInAs(supplierAccount());
});
afterEach(clearSession);

test('the demo supplier has its conversations, two of them unread', async () => {
  const conversations = await listConversations();
  expect(conversations).toHaveLength(3);
  expect(conversations.every((conversation) => conversation.supplierId === SUPPLIER_ID)).toBe(true);
  expect(await countUnreadConversations()).toBe(2);
  const inquiry = conversations.find((conversation) => conversation.type === 'INQUIRY');
  expect(inquiry.subject).toMatch(/^Question sur « /);
  expect(inquiry.counterpart.name).toBe('Café Al Andalous');
});

test('opening a conversation marks it read, with its notification', async () => {
  const unread = (await listConversations()).find((conversation) => conversation.unreadCount > 0);
  await markConversationRead(unread.id);
  expect((await getConversation(unread.id)).unreadCount).toBe(0);
  expect(await countUnreadConversations()).toBe(1);
  const { items } = await listNotifications();
  expect(items.find((item) => item.conversationId === unread.id).read).toBe(true);
});

test('writing on an order opens its conversation; the merchant reads and answers', async () => {
  const order = getDb().orders.find((item) => item.supplierId === SUPPLIER_ID && item.status === 'DELIVERED');
  const empty = await getOrderConversation(order.id);
  expect(empty).toMatchObject({ id: null, messages: [], canWrite: true });

  const sent = await sendMessage({ orderId: order.id, body: '  Merci pour votre commande !  ' });
  expect(sent.id).toEqual(expect.any(String));
  expect(sent.messages).toEqual([expect.objectContaining({ from: 'supplier', body: 'Merci pour votre commande !' })]);

  signInAs(order.merchantId);
  const mine = await listConversations();
  expect(mine.find((conversation) => conversation.id === sent.id)).toMatchObject({ unreadCount: 1, subject: `Commande ${order.id}` });
  await sendMessage({ conversationId: sent.id, body: 'Avec plaisir.' });
  await sendMessage({ conversationId: sent.id, body: 'À la prochaine.' });

  // The supplier gets one unread notification for the conversation, the latest message.
  signInAs(supplierAccount());
  const { items } = await listNotifications();
  const forConversation = items.filter((item) => item.conversationId === sent.id && !item.read);
  expect(forConversation).toHaveLength(1);
  expect(forConversation[0].message).toBe('À la prochaine.');
});

test('a conversation belongs to its two parties only', async () => {
  const conversation = (await listConversations())[0];
  signInAs(supplierAccount('huilerie-zitoun'));
  await expect(getConversation(conversation.id)).rejects.toMatchObject({ code: 'not_found' });
  await expect(sendMessage({ conversationId: conversation.id, body: 'Bonjour' })).rejects.toMatchObject({ code: 'not_found' });
  signInAs('u-admin');
  await expect(listConversations()).rejects.toMatchObject({ code: 'forbidden' });
});

test('an empty message is refused', async () => {
  const conversation = (await listConversations())[0];
  await expect(sendMessage({ conversationId: conversation.id, body: '   ' })).rejects.toMatchObject({ code: 'validation' });
});

test('a refusal goes in the order’s conversation with its reason', async () => {
  const order = getDb().orders.find((item) => item.supplierId === SUPPLIER_ID && item.status === 'PENDING');
  await updateMyOrderStatus(order.id, 'refuse', { reason: 'Rupture de stock' });
  const conversation = await getOrderConversation(order.id);
  expect(conversation.messages[conversation.messages.length - 1]).toMatchObject({ from: 'system', body: expect.stringContaining('Motif : Rupture de stock') });
});

test('a merchant asks a supplier before buying; the same question thread is reused', async () => {
  signInAs('u-m-05');
  const product = getDb().products.find((item) => item.supplierId === SUPPLIER_ID && item.status === 'PUBLISHED');
  const first = await startInquiry({ supplierId: SUPPLIER_ID, productId: product.id, body: 'Quel délai de livraison ?' });
  const second = await startInquiry({ supplierId: SUPPLIER_ID, productId: product.id, body: 'Et pour Tanger ?' });
  expect(second.id).toBe(first.id);
  expect(second.messages).toHaveLength(2);

  signInAs(supplierAccount());
  await expect(startInquiry({ supplierId: SUPPLIER_ID, body: 'Bonjour' })).rejects.toMatchObject({ code: 'forbidden' });
  expect((await listConversations()).some((conversation) => conversation.id === first.id)).toBe(true);
});

test('after a merchant’s account is deleted, the conversation stays but is closed', async () => {
  const conversation = (await listConversations()).find((item) => item.type === 'INQUIRY');
  signInAs('u-admin');
  await deleteUser(conversation.merchantId);
  signInAs(supplierAccount());
  const closed = await getConversation(conversation.id);
  expect(closed).toMatchObject({ canWrite: false, counterpart: expect.objectContaining({ name: 'Café Al Andalous', deleted: true }) });
  await expect(sendMessage({ conversationId: conversation.id, body: 'Bonjour ?' })).rejects.toMatchObject({ code: 'forbidden' });
});
