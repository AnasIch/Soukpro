import { getCatalogue } from './catalogueService';
import { createCategory, deleteCategory, listCategories, updateCategory } from './categoryService';
import { getDb, resetDb } from './mock/db';
import { listNotifications, markAllNotificationsRead } from './notificationService';
import { getDashboardStats, getStatistics } from './statsService';
import { approveSupplier, listSuppliers, rejectSupplier, simulateSupplierRequest, suspendSupplier, reactivateSupplier } from './supplierService';
import { reactivateUser, suspendUser } from './userService';
import { login, register } from './authService';
import { clearSession, saveSession } from './session';

const NOW = new Date('2026-12-20T10:00:00');
const signInAs = (id) => {
  const user = getDb().users.find((candidate) => candidate.id === id);
  saveSession({ user: { id: user.id, role: user.role, name: user.name } }, true);
};

beforeEach(() => {
  resetDb(NOW);
  signInAs('u-admin');
});
afterEach(clearSession);

describe('demo seed', () => {
  test('has the expected accounts, suppliers and orders', () => {
    const db = getDb();
    const count = (status) => db.suppliers.filter((supplier) => supplier.status === status).length;
    expect(db.users.filter((user) => user.role === 'admin')).toHaveLength(2);
    expect(db.users.filter((user) => user.role === 'commercant')).toHaveLength(20);
    expect([count('PENDING'), count('REJECTED'), count('SUSPENDED')]).toEqual([2, 1, 1]);
    expect(db.orders).toHaveLength(83); // 80 random + 3 fresh ones for the demo supplier
    db.orders.forEach((order) => {
      const lineSum = order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
      expect(order.total).toBeCloseTo(lineSum, 2);
      // One supplier per order: every line comes from the order's supplier.
      order.lines.forEach((line) => expect(db.products.find((p) => p.id === line.productId).supplierId).toBe(order.supplierId));
      expect(Date.parse(order.createdAt)).toBeLessThanOrEqual(NOW.getTime());
    });
    expect(new Set(db.orders.map((order) => order.status)).size).toBeGreaterThanOrEqual(5);
  });

  test('the same date gives the same data', () => {
    const first = JSON.stringify(getDb().orders);
    resetDb(NOW);
    expect(JSON.stringify(getDb().orders)).toBe(first);
  });
});

describe('public catalogue', () => {
  test('hides the products of suppliers that are not approved', () => {
    const { catalogueProducts, suppliersWithCounts } = getCatalogue();
    const hidden = getDb().suppliers.filter((supplier) => supplier.status !== 'APPROVED').map((supplier) => supplier.id);
    expect(hidden).toContain('karton-pro');
    expect(catalogueProducts.some((product) => hidden.includes(product.supplierId))).toBe(false);
    expect(suppliersWithCounts.some((supplier) => hidden.includes(supplier.id))).toBe(false);
  });

  test('suspending then reactivating a supplier removes then restores its products', async () => {
    const owns = () => getCatalogue().catalogueProducts.filter((product) => product.supplierId === 'modepro-maroc').length;
    const before = owns();
    expect(before).toBeGreaterThan(0);
    await suspendSupplier('modepro-maroc');
    expect(owns()).toBe(0);
    await reactivateSupplier('modepro-maroc');
    expect(owns()).toBe(before);
  });
});

describe('supplier requests', () => {
  test('approving a request notifies the supplier', async () => {
    const approved = await approveSupplier('bijoux-dar-hilal');
    expect(approved.status).toBe('APPROVED');
    const inbox = getDb().notifications.filter((n) => n.recipient === 'u-s-bijoux-dar-hilal');
    expect(inbox[0].title).toBe('Compte fournisseur approuvé');
  });

  test('a rejection needs a reason and keeps it', async () => {
    await expect(rejectSupplier('nour-bureau-pro', '')).rejects.toMatchObject({ code: 'validation' });
    const rejected = await rejectSupplier('nour-bureau-pro', 'Documents incomplets');
    expect(rejected).toMatchObject({ status: 'REJECTED', rejectionReason: 'Documents incomplets' });
    await expect(approveSupplier('nour-bureau-pro')).rejects.toMatchObject({ code: 'invalid_transition' });
  });

  test('a new registration is pending and notifies the admins', async () => {
    const { unreadCount } = await listNotifications();
    await register({
      role: 'fournisseur',
      values: {
        companyName: 'Atelier Démo',
        contactName: 'Test Démo',
        email: 'atelier@demo.soukpro.ma',
        phone: '0522000000',
        address: 'Lot 1',
        city: 'Rabat',
        businessCategory: 'telephonie-accessoires',
        description: 'Démo',
        password: 'Demo2026!',
      },
    });
    const suppliers = await listSuppliers();
    expect(suppliers.find((supplier) => supplier.name === 'Atelier Démo').status).toBe('PENDING');
    expect((await listNotifications()).unreadCount).toBe(unreadCount + 1);

    await simulateSupplierRequest();
    expect((await listNotifications()).unreadCount).toBe(unreadCount + 2);
    await markAllNotificationsRead();
    expect((await listNotifications()).unreadCount).toBe(0);
  });
});

describe('categories', () => {
  test('names must be unique', async () => {
    await expect(createCategory({ name: 'telephonie & accessoires', groupe: 'high-tech' })).rejects.toMatchObject({ code: 'duplicate_name' });
    const created = await createCategory({ name: 'Surgelés', description: 'Produits surgelés', groupe: 'maison-beaute' });
    expect(created).toMatchObject({ id: 'surgeles', productCount: 0, groupeLabel: 'Maison et beauté' });
    await expect(updateCategory('surgeles', { name: 'Téléphonie & Accessoires', groupe: 'high-tech' })).rejects.toMatchObject({ code: 'duplicate_name' });
  });

  test('a category with products cannot be deleted; an empty one can', async () => {
    await expect(deleteCategory('telephonie-accessoires')).rejects.toMatchObject({ code: 'category_has_products' });
    await createCategory({ name: 'Surgelés', groupe: 'maison-beaute' });
    await deleteCategory('surgeles');
    expect((await listCategories()).some((category) => category.id === 'surgeles')).toBe(false);
  });
});

describe('statistics', () => {
  test('revenue counts delivered orders only', async () => {
    const delivered = getDb()
      .orders.filter((order) => order.status === 'DELIVERED')
      .reduce((sum, order) => sum + order.total, 0);
    const { summary, ordersPerMonth } = await getDashboardStats();
    expect(summary.revenue).toBeCloseTo(delivered, 2);
    expect(ordersPerMonth.reduce((sum, month) => sum + month.revenue, 0)).toBeCloseTo(delivered, 2);
    expect(summary.pending + summary.inProgress + summary.delivered + summary.closed).toBe(83);
  });

  test('a date range keeps only the orders placed in it', async () => {
    const from = new Date('2026-12-01T00:00:00');
    const stats = await getStatistics({ from, to: NOW });
    const expected = getDb().orders.filter((order) => Date.parse(order.createdAt) >= from.getTime()).length;
    expect(stats.counts.orders).toBe(expected);
    expect(stats.perMonth).toHaveLength(1);
  });

  test('compares the period with the one of the same length just before', async () => {
    const from = new Date('2026-11-21T00:00:00');
    const previousFrom = new Date(from.getTime() - (NOW.getTime() - from.getTime()));
    const orders = getDb().orders;
    const inCurrent = orders.filter((order) => Date.parse(order.createdAt) >= from.getTime());
    const inPrevious = orders.filter((order) => Date.parse(order.createdAt) >= previousFrom.getTime() && Date.parse(order.createdAt) < from.getTime());
    const { figures } = await getStatistics({ from, to: NOW });
    expect(figures.orders.value).toBe(inCurrent.length);
    expect(figures.orders.previous).toBe(inPrevious.length);
    const delivered = inCurrent.filter((order) => order.status === 'DELIVERED');
    const revenue = delivered.reduce((sum, order) => sum + order.total, 0);
    expect(figures.revenue.value).toBeCloseTo(revenue, 2);
    expect(figures.averageOrder.value).toBeCloseTo(delivered.length ? revenue / delivered.length : 0, 1);
  });
});

describe('accounts', () => {
  test('an admin cannot suspend themself or another admin', async () => {
    await expect(suspendUser('u-admin')).rejects.toMatchObject({ code: 'forbidden' });
    await expect(suspendUser('u-admin-2')).rejects.toMatchObject({ code: 'forbidden' });
  });

  test('a suspended merchant cannot sign in until reactivated', async () => {
    await suspendUser('u-m-02');
    await expect(login({ identifier: 'commercant02@demo.soukpro.ma', password: 'Demo2026!' })).rejects.toMatchObject({
      code: 'account_suspended',
    });
    await reactivateUser('u-m-02');
    await expect(login({ identifier: 'commercant02@demo.soukpro.ma', password: 'Demo2026!' })).resolves.toHaveProperty('user');
  });

  test('admin services refuse other roles', async () => {
    signInAs('u-m-01');
    await expect(listSuppliers()).rejects.toMatchObject({ code: 'forbidden' });
    await expect(suspendUser('u-m-02')).rejects.toMatchObject({ code: 'forbidden' });
  });

  test('the demo admin signs in', async () => {
    const { user } = await login({ identifier: 'admin@soukpro.ma', password: 'Admin2026!' });
    expect(user).toMatchObject({ role: 'admin', status: 'ACTIVE' });
    expect(user).not.toHaveProperty('password');
  });
});

describe('deleteUser', () => {
  test('removes a merchant and keeps its orders with the frozen name', async () => {
    const { deleteUser, listUsers } = require('./userService');
    const { listOrders } = require('./orderService');
    const before = (await listOrders()).filter((order) => order.merchant.id === 'u-m-02');
    await deleteUser('u-m-02');
    expect((await listUsers()).some((user) => user.id === 'u-m-02')).toBe(false);
    const after = (await listOrders()).filter((order) => order.merchant.deleted);
    expect(after).toHaveLength(before.length);
    expect(before.length).toBeGreaterThan(0);
    expect(after[0].merchant.businessName).toBe(before[0].merchant.businessName);
  });

  test('removes a supplier account with its supplier and products', async () => {
    const { deleteUser } = require('./userService');
    const { listProducts } = require('./productService');
    const { listSuppliers } = require('./supplierService');
    await deleteUser('u-s-karton-pro');
    expect((await listSuppliers()).some((supplier) => supplier.id === 'karton-pro')).toBe(false);
    expect((await listProducts()).some((product) => product.supplierId === 'karton-pro')).toBe(false);
  });

  test('refuses to delete an admin or yourself', async () => {
    const { deleteUser } = require('./userService');
    await expect(deleteUser('u-admin-2')).rejects.toThrow('Un administrateur ne peut pas être supprimé.');
    await expect(deleteUser('u-admin')).rejects.toThrow('Vous ne pouvez pas supprimer votre propre compte.');
  });
});
