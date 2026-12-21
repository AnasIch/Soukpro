import { PHOTOS } from 'data/images';
import { getDb, resetDb } from './mock/db';
import { listNotifications } from './notificationService';
import { getMySupplierDashboard, getMySupplierStatistics } from './statsService';
import { getMyCompany, updateMyCompany } from './supplierCompanyService';
import { countOrdersToHandle, getMyOrder, listMyOrders, updateMyOrderStatus } from './supplierOrderService';
import { createMyProduct, deleteMyProduct, listMyProducts, updateMyProduct } from './supplierProductService';
import { clearSession, saveSession } from './session';

const NOW = new Date('2026-12-20T10:00:00');
const SUPPLIER_ID = 'derb-omar-distribution';

const signInAs = (id) => {
  const user = getDb().users.find((candidate) => candidate.id === id);
  saveSession({ user: { id: user.id, role: user.role, name: user.name } }, true);
};
const accountOf = (supplierId) => getDb().users.find((user) => user.supplierId === supplierId);
const signInSupplier = (supplierId = SUPPLIER_ID) => signInAs(accountOf(supplierId).id);
const ownOrders = (status, supplierId = SUPPLIER_ID) =>
  getDb().orders.filter((order) => order.supplierId === supplierId && (!status || order.status === status));
/** A new order waiting for its supplier's answer; signs that supplier in. */
const takePendingOrder = () => {
  const order = getDb().orders.find((item) => item.status === 'PENDING');
  signInSupplier(order.supplierId);
  return order;
};

const productValues = (overrides = {}) => ({
  name: 'Semoule fine – sac 25 kg',
  category: getDb().categories[0].id,
  brand: 'Dari',
  unit: 'sac',
  price: 210,
  minQuantity: 5,
  stock: 'in_stock',
  description: 'Semoule de blé dur, sac de 25 kg.',
  photo: PHOTOS.oliveOil,
  alt: 'Sac de semoule',
  ...overrides,
});

beforeEach(() => {
  resetDb(NOW);
  signInSupplier();
});
afterEach(clearSession);

describe('access', () => {
  test('a supplier only sees its own orders', async () => {
    const orders = await listMyOrders();
    expect(orders).toHaveLength(ownOrders().length);
    expect(orders.every((order) => order.supplierId === SUPPLIER_ID)).toBe(true);
    const other = getDb().orders.find((order) => order.supplierId !== SUPPLIER_ID);
    await expect(getMyOrder(other.id)).rejects.toMatchObject({ code: 'not_found' });
  });

  test('other roles cannot use the supplier services', async () => {
    signInAs('u-admin');
    await expect(listMyOrders()).rejects.toMatchObject({ code: 'forbidden' });
    await expect(listMyProducts()).rejects.toMatchObject({ code: 'forbidden' });
  });
});

describe('orders', () => {
  test('a new order goes from accepted to delivered and counts as revenue then', async () => {
    const pending = takePendingOrder();
    const before = (await getMySupplierDashboard()).summary.revenue;
    expect(await countOrdersToHandle()).toBe(ownOrders('PENDING', pending.supplierId).length);

    let order = await updateMyOrderStatus(pending.id, 'accept');
    expect(order.actions).toEqual(['prepare', 'cancel']);
    order = await updateMyOrderStatus(pending.id, 'prepare');
    order = await updateMyOrderStatus(pending.id, 'ship');
    expect(order.actions).toEqual(['deliver']);
    order = await updateMyOrderStatus(pending.id, 'deliver');
    expect(order.status).toBe('DELIVERED');
    expect(order.history.map((step) => step.status)).toEqual(['PENDING', 'ACCEPTED', 'PREPARING', 'SHIPPED', 'DELIVERED']);

    const after = (await getMySupplierDashboard()).summary.revenue;
    expect(after).toBeCloseTo(before + pending.total, 2);
  });

  test('refusing needs a reason, which the merchant receives', async () => {
    const pending = takePendingOrder();
    await expect(updateMyOrderStatus(pending.id, 'refuse', { reason: '' })).rejects.toMatchObject({ code: 'validation' });
    await updateMyOrderStatus(pending.id, 'refuse', { reason: 'Rupture de stock' });
    signInAs(pending.merchantId);
    const { items } = await listNotifications();
    expect(items[0]).toMatchObject({ type: 'ORDER_STATUS', orderId: pending.id });
    expect(items[0].message).toContain('Rupture de stock');
  });

  test('a closed order cannot move any more', async () => {
    const delivered = ownOrders('DELIVERED')[0];
    await expect(updateMyOrderStatus(delivered.id, 'cancel', { reason: 'Erreur de saisie' })).rejects.toMatchObject({ code: 'invalid_transition' });
  });
});

describe('products', () => {
  test('a new product waits for the admin, who is notified', async () => {
    const product = await createMyProduct(productValues());
    expect(product).toMatchObject({ status: 'PENDING', supplierId: SUPPLIER_ID, visible: false });
    signInAs('u-admin');
    const { items } = await listNotifications();
    expect(items.some((item) => item.productId === product.id && item.type === 'PRODUCT_REVIEW')).toBe(true);
  });

  test('a supplier not approved yet cannot propose products', async () => {
    const pendingSupplier = getDb().suppliers.find((supplier) => supplier.status === 'PENDING');
    signInSupplier(pendingSupplier.id);
    await expect(createMyProduct(productValues())).rejects.toMatchObject({ code: 'supplier_not_approved' });
    expect((await getMyCompany()).canSell).toBe(false);
  });

  test('price and stock change at once; a new name goes back to review', async () => {
    const published = getDb().products.find((product) => product.supplierId === SUPPLIER_ID && product.status === 'PUBLISHED');
    const base = { ...published, description: published.description ?? '' };

    const priced = await updateMyProduct(published.id, { ...base, price: 999, stock: 'low' });
    expect(priced.sentToReview).toBe(false);
    expect(priced.product).toMatchObject({ status: 'PUBLISHED', price: 999, stock: 'low', visible: true });

    const renamed = await updateMyProduct(published.id, { ...base, name: `${published.name} (nouveau)` });
    expect(renamed.sentToReview).toBe(true);
    expect(renamed.product).toMatchObject({ status: 'PENDING', visible: false });
  });

  test('a refused product goes back to review once edited', async () => {
    const refused = getDb().products.find((product) => product.status === 'REJECTED');
    signInSupplier(refused.supplierId);
    const { product, sentToReview } = await updateMyProduct(refused.id, { ...productValues(), ...refused, description: 'Photo corrigée.' });
    expect(sentToReview).toBe(true);
    expect(product).toMatchObject({ status: 'PENDING', rejectionReason: null });
  });

  test('a supplier cannot edit or delete another supplier’s product', async () => {
    const other = getDb().products.find((product) => product.supplierId !== SUPPLIER_ID);
    await expect(updateMyProduct(other.id, { ...productValues(), ...other })).rejects.toMatchObject({ code: 'not_found' });
    await expect(deleteMyProduct(other.id)).rejects.toMatchObject({ code: 'not_found' });
  });

  test('deleting a product keeps the orders that contain it', async () => {
    const ordered = ownOrders()[0].lines[0].productId;
    const ordersBefore = getDb().orders.length;
    await deleteMyProduct(ordered);
    expect(getDb().products.some((product) => product.id === ordered)).toBe(false);
    expect(getDb().orders).toHaveLength(ordersBefore);
  });
});

describe('company and figures', () => {
  test('renaming the company keeps its public address and refuses a taken name', async () => {
    const company = await getMyCompany();
    const values = { name: 'Derb Omar Grossiste', description: company.description, city: company.city, address: company.address, phone: company.phone };
    const updated = await updateMyCompany(values);
    expect(updated).toMatchObject({ id: SUPPLIER_ID, name: 'Derb Omar Grossiste' });
    expect(accountOf(SUPPLIER_ID).businessName).toBe('Derb Omar Grossiste');
    await expect(updateMyCompany({ ...values, name: 'huilerie ZITOUN' })).rejects.toMatchObject({ code: 'duplicate_name' });
  });

  test('the figures only count the supplier’s own delivered orders', async () => {
    const delivered = ownOrders('DELIVERED').reduce((sum, order) => sum + order.total, 0);
    const dashboard = await getMySupplierDashboard();
    expect(dashboard.summary.total).toBe(ownOrders().length);
    expect(dashboard.summary.revenue).toBeCloseTo(delivered, 2);
    expect(dashboard.kpis.ordersToHandle.value).toBe(ownOrders('PENDING').length);
    const stats = await getMySupplierStatistics({ from: new Date('2026-01-01T00:00:00'), to: NOW });
    expect(stats.topProducts.reduce((sum, product) => sum + product.revenue, 0)).toBeLessThanOrEqual(delivered + 0.01);
  });
});
