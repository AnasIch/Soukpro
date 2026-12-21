import { getDb, resetDb, updateDb } from './mock/db';
import { updateMyDelivery } from './accountService';
import { placeOrder, previewCart } from './checkoutService';
import { cancelMyOrder, countMyOpenOrders, getMyOrder, getReorderItems, listMyOrders } from './merchantOrderService';
import { getMyMerchantDashboard } from './statsService';
import { updateMyOrderStatus } from './supplierOrderService';
import { cartLineIssue, cleanDelivery } from './rules';
import { clearSession, saveSession } from './session';

const NOW = new Date('2026-12-20T10:00:00');
const MERCHANT_ID = 'u-m-01';
const DELIVERY = { address: '24 boulevard Mohammed V', city: 'Casablanca', phone: '06 12 34 56 78' };

const signInAs = (id) => {
  const user = getDb().users.find((candidate) => candidate.id === id);
  saveSession({ user: { id: user.id, role: user.role, name: user.name } }, true);
};
const supplierOf = (product) => getDb().suppliers.find((item) => item.id === product.supplierId);
/** Published, in-stock products of approved suppliers. */
const orderable = () =>
  getDb().products.filter((product) => product.status === 'PUBLISHED' && product.stock !== 'out' && supplierOf(product)?.status === 'APPROVED');
/** Two orderable products of two different suppliers. */
const twoSuppliers = () => {
  const [first] = orderable();
  const second = orderable().find((product) => product.supplierId !== first.supplierId);
  return [first, second];
};
const setProduct = (id, changes) =>
  updateDb((db) => ({ ...db, products: db.products.map((product) => (product.id === id ? { ...product, ...changes } : product)) }));

beforeEach(() => {
  resetDb(NOW);
  signInAs(MERCHANT_ID);
});
afterEach(clearSession);

describe('rules', () => {
  test('a cart line needs a public, in-stock product and at least its minimum', () => {
    const [product] = orderable();
    const supplier = supplierOf(product);
    expect(cartLineIssue(product, supplier, product.minQuantity)).toBeNull();
    expect(cartLineIssue(product, supplier, product.minQuantity - 1).code).toBe('below_minimum');
    expect(cartLineIssue(product, supplier, 2.5).code).toBe('below_minimum');
    expect(cartLineIssue({ ...product, stock: 'out' }, supplier, product.minQuantity).code).toBe('out_of_stock');
    expect(cartLineIssue({ ...product, status: 'PENDING' }, supplier, product.minQuantity).code).toBe('unavailable');
    expect(cartLineIssue(product, { ...supplier, status: 'SUSPENDED' }, product.minQuantity).code).toBe('unavailable');
    expect(cartLineIssue(null, null, 1).code).toBe('unavailable');
  });

  test('a delivery needs an address, a city and a Moroccan phone', () => {
    expect(cleanDelivery({ ...DELIVERY, address: '  24   bd  Anfa ' })).toEqual({ ...DELIVERY, address: '24 bd Anfa' });
    expect(() => cleanDelivery({ ...DELIVERY, address: '' })).toThrow('adresse');
    expect(() => cleanDelivery({ ...DELIVERY, city: '' })).toThrow('ville');
    expect(() => cleanDelivery({ ...DELIVERY, phone: '12' })).toThrow('numéro');
  });
});

describe('cart and checkout', () => {
  test('the cart is read against the catalogue: grouped by supplier, tier prices, problems flagged', async () => {
    clearSession(); // visitors can see their cart too
    const [first, second] = twoSuppliers();
    const big = first.minQuantity * 10;
    const cart = await previewCart({ [first.id]: big, [second.id]: second.minQuantity - 1, 'produit-disparu': 3 });
    expect(cart.groups).toHaveLength(2);
    const firstLine = cart.groups.find((group) => group.supplier.id === first.supplierId).lines[0];
    expect(firstLine.unitPrice).toBeLessThan(first.price); // -8 % from 10× the minimum
    expect(firstLine.issue).toBeNull();
    expect(cart.groups.find((group) => group.supplier.id === second.supplierId).lines[0].issue.code).toBe('below_minimum');
    expect(cart.missing).toHaveLength(1);
    expect(cart.issueCount).toBe(2);
    expect(cart.orderCount).toBe(1);
    expect(cart.total).toBe(firstLine.lineTotal);
  });

  test('one order per supplier, pending, each supplier notified', async () => {
    const [first, second] = twoSuppliers();
    const before = getDb().orders.length;
    const result = await placeOrder({
      items: { [first.id]: first.minQuantity, [second.id]: second.minQuantity * 3 },
      delivery: DELIVERY,
      payment: 'TRANSFER',
      note: 'Livrer avant midi.',
    });
    expect(result.orders).toHaveLength(2);
    const db = getDb();
    expect(db.orders).toHaveLength(before + 2);
    const ids = result.orders.map((order) => order.id);
    expect(new Set(ids).size).toBe(2);
    expect(ids.every((id) => !db.orders.slice(0, before).some((order) => order.id === id))).toBe(true);
    result.orders.forEach(({ id, supplierId }) => {
      const order = db.orders.find((item) => item.id === id);
      expect(order).toMatchObject({ merchantId: MERCHANT_ID, supplierId, status: 'PENDING', payment: 'TRANSFER', note: 'Livrer avant midi.', delivery: DELIVERY, city: 'Casablanca' });
      expect(order.total).toBe(order.lines.reduce((sum, line) => sum + line.lineTotal, 0));
      const account = db.users.find((user) => user.supplierId === supplierId);
      expect(db.notifications.find((item) => item.orderId === id)).toMatchObject({ recipient: account.id, type: 'NEW_ORDER', read: false });
    });
  });

  test('the supplier sees the new order and answers it; the merchant follows it', async () => {
    const [product] = orderable();
    const { orders } = await placeOrder({ items: [{ productId: product.id, quantity: product.minQuantity }], delivery: DELIVERY, payment: 'ON_DELIVERY' });
    signInAs(getDb().users.find((user) => user.supplierId === product.supplierId).id);
    await updateMyOrderStatus(orders[0].id, 'accept');
    signInAs(MERCHANT_ID);
    const order = await getMyOrder(orders[0].id);
    expect(order).toMatchObject({ status: 'ACCEPTED', canCancel: false, supplier: { id: product.supplierId } });
  });

  test('saves the delivery address for next time only when asked', async () => {
    const [product] = orderable();
    const other = { ...DELIVERY, address: '3 rue de Tanger, entrepôt B' };
    await placeOrder({ items: { [product.id]: product.minQuantity }, delivery: other, payment: 'ON_DELIVERY' });
    expect(getDb().users.find((user) => user.id === MERCHANT_ID).delivery.address).not.toBe(other.address);
    await placeOrder({ items: { [product.id]: product.minQuantity }, delivery: other, payment: 'ON_DELIVERY', saveDelivery: true });
    expect(getDb().users.find((user) => user.id === MERCHANT_ID).delivery).toEqual(other);
  });

  test('refuses a cart that changed, an empty cart, and accounts that are not merchants', async () => {
    const [product] = orderable();
    const items = { [product.id]: product.minQuantity };
    setProduct(product.id, { stock: 'out' });
    await expect(placeOrder({ items, delivery: DELIVERY, payment: 'ON_DELIVERY' })).rejects.toMatchObject({ code: 'cart_changed' });
    await expect(placeOrder({ items: {}, delivery: DELIVERY, payment: 'ON_DELIVERY' })).rejects.toMatchObject({ code: 'validation' });
    setProduct(product.id, { stock: 'in_stock' });
    await expect(placeOrder({ items, delivery: DELIVERY, payment: 'CARTE' })).rejects.toMatchObject({ code: 'validation' });

    clearSession();
    await expect(placeOrder({ items, delivery: DELIVERY, payment: 'ON_DELIVERY' })).rejects.toMatchObject({ code: 'forbidden' });
    signInAs(getDb().users.find((user) => user.supplierId === product.supplierId).id);
    await expect(placeOrder({ items, delivery: DELIVERY, payment: 'ON_DELIVERY' })).rejects.toMatchObject({ code: 'forbidden' });
    signInAs('u-m-15'); // suspended merchant
    await expect(placeOrder({ items, delivery: DELIVERY, payment: 'ON_DELIVERY' })).rejects.toMatchObject({ code: 'forbidden' });
    expect(getDb().orders.filter((order) => order.status === 'PENDING' && order.createdAt > NOW.toISOString())).toHaveLength(0);
  });
});

describe('merchant orders', () => {
  test('lists only its own orders; another merchant’s order does not exist for it', async () => {
    const orders = await listMyOrders();
    expect(orders.length).toBeGreaterThan(0);
    expect(orders.every((order) => order.merchantId === MERCHANT_ID)).toBe(true);
    const foreign = getDb().orders.find((order) => order.merchantId !== MERCHANT_ID);
    await expect(getMyOrder(foreign.id)).rejects.toMatchObject({ code: 'not_found' });
    const open = orders.filter((order) => ['PENDING', 'ACCEPTED', 'PREPARING', 'SHIPPED'].includes(order.status)).length;
    expect(await countMyOpenOrders()).toBe(open);
  });

  test('cancels a pending order; the supplier is told, the reason goes in the conversation', async () => {
    const [product] = orderable();
    const { orders } = await placeOrder({ items: { [product.id]: product.minQuantity }, delivery: DELIVERY, payment: 'ON_DELIVERY' });
    const cancelled = await cancelMyOrder(orders[0].id, { reason: 'Commandé en double.' });
    expect(cancelled).toMatchObject({ status: 'CANCELLED', cancelledBy: 'merchant', canCancel: false });
    const db = getDb();
    const account = db.users.find((user) => user.supplierId === product.supplierId);
    expect(db.notifications.find((item) => item.orderId === orders[0].id && item.type === 'ORDER_STATUS')).toMatchObject({ recipient: account.id });
    const conversation = db.conversations.find((item) => item.orderId === orders[0].id);
    expect(conversation.messages.at(-1)).toMatchObject({ from: 'system', body: expect.stringContaining('Commandé en double.') });
  });

  test('cannot cancel once the supplier has answered', async () => {
    const accepted = getDb().orders.find((order) => order.merchantId === MERCHANT_ID && order.status === 'DELIVERED');
    await expect(cancelMyOrder(accepted.id)).rejects.toMatchObject({ code: 'invalid_transition' });
  });

  test('orders again what is still on sale, at least at the current minimum', async () => {
    const order = getDb().orders.find((item) => item.merchantId === MERCHANT_ID && item.lines.length > 1);
    const [gone, kept] = order.lines;
    setProduct(gone.productId, { status: 'REJECTED' });
    setProduct(kept.productId, { minQuantity: kept.quantity + 5, stock: 'in_stock' });
    const { items, skipped } = await getReorderItems(order.id);
    expect(skipped).toEqual([{ name: gone.productName, reason: expect.any(String) }]);
    expect(items.find((item) => item.productId === kept.productId).quantity).toBe(kept.quantity + 5);
    expect(items.some((item) => item.productId === gone.productId)).toBe(false);
  });
});

describe('account and dashboard', () => {
  test('keeps the delivery address of a merchant only', async () => {
    const user = await updateMyDelivery({ ...DELIVERY, address: '5 rue Ibn Batouta' });
    expect(user.delivery.address).toBe('5 rue Ibn Batouta');
    expect(user.password).toBeUndefined();
    signInAs('u-admin');
    await expect(updateMyDelivery(DELIVERY)).rejects.toMatchObject({ code: 'forbidden' });
  });

  test('the dashboard counts the merchant’s own orders', async () => {
    const own = getDb().orders.filter((order) => order.merchantId === MERCHANT_ID);
    const data = await getMyMerchantDashboard();
    expect(data.summary.total).toBe(own.length);
    expect(data.kpis.pending.value).toBe(own.filter((order) => order.status === 'PENDING').length);
    expect(data.spentPerMonth).toHaveLength(6);
    expect(data.topSuppliers.every((entry, index, list) => index === 0 || list[index - 1].spent >= entry.spent)).toBe(true);
    signInAs('u-admin');
    await expect(getMyMerchantDashboard()).rejects.toMatchObject({ code: 'forbidden' });
  });
});
