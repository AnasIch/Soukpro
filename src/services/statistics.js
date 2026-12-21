// Figures for the admin dashboard and the Statistiques page, computed from
// the demo database. Pure functions of (db, options), tested in
// statistics.test.js. Business definitions: see services/rules.js.
import { ROLE_KEYS } from 'data/accounts';
import { ORDER_STATUS_ORDER, ORDER_STATUSES, REVENUE_STATUSES } from 'data/orderStatuses';
import { computeRevenue, summarizeOrders } from './rules';

const DAY = 24 * 60 * 60 * 1000;
const monthLabel = new Intl.DateTimeFormat('fr-FR', { month: 'short' });
const monthYearLabel = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: '2-digit' });

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const monthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
const round2 = (value) => Math.round(value * 100) / 100;
/** Local-time month of an ISO date (a UTC slice would shift late-evening dates). */
const monthOf = (iso) => monthKey(new Date(iso));

/** Month buckets from `from` to `to` (inclusive): [{ key: '2026-07', label: 'Juil.' }]. */
export function monthsBetween(from, to) {
  const months = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), 1);
  const spansYears = from.getFullYear() !== to.getFullYear();
  while (cursor <= to) {
    months.push({ key: monthKey(cursor), label: capitalize((spansYears ? monthYearLabel : monthLabel).format(cursor)) });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}

/** The last `count` months up to `now`, current month included. */
export const lastMonths = (now, count = 6) => monthsBetween(new Date(now.getFullYear(), now.getMonth() - (count - 1), 1), now);

const inRange = (iso, from, to) => {
  const time = Date.parse(iso);
  return (!from || time >= from.getTime()) && (!to || time <= to.getTime());
};

/** % change from `previous` to `current`, one decimal; null when there is no base. */
export const trend = (current, previous) => (previous ? Math.round(((current - previous) / previous) * 1000) / 10 : null);

/** Counts and the 30-day trend of the dashboard KPIs. */
export function computeKpis(db, now = new Date()) {
  const last30 = new Date(now.getTime() - 30 * DAY);
  const previous30 = new Date(now.getTime() - 60 * DAY);
  const created = (list, from, to) => list.filter((item) => inRange(item.createdAt, from, to)).length;

  const merchants = db.users.filter((user) => user.role === ROLE_KEYS.merchant);
  const approved = db.suppliers.filter((supplier) => supplier.status === 'APPROVED');
  // Published = approved by an admin; pending submissions are counted apart.
  const published = db.products.filter((product) => product.status === 'PUBLISHED');

  return {
    suppliers: {
      value: approved.length,
      trend: trend(created(approved, last30, now), created(approved, previous30, last30)),
    },
    merchants: { value: merchants.length, trend: trend(created(merchants, last30, now), created(merchants, previous30, last30)) },
    products: { value: published.length, trend: trend(created(published, last30, now), created(published, previous30, last30)) },
    pendingProducts: { value: db.products.filter((product) => product.status === 'PENDING').length },
    orders: { value: db.orders.length, trend: trend(created(db.orders, last30, now), created(db.orders, previous30, last30)) },
    pendingRequests: { value: db.suppliers.filter((supplier) => supplier.status === 'PENDING').length },
  };
}

/** Orders per month: [{ month, label, orders, revenue }]; revenue = delivered only. */
export function ordersPerMonth(orders, months) {
  return months.map(({ key, label }) => {
    const inMonth = orders.filter((order) => monthOf(order.createdAt) === key);
    return { month: key, label, orders: inMonth.length, revenue: computeRevenue(inMonth) };
  });
}

/** New merchants and suppliers per month: [{ month, label, merchants, suppliers }]. */
export function registrationsPerMonth(db, months) {
  const merchants = db.users.filter((user) => user.role === ROLE_KEYS.merchant);
  return months.map(({ key, label }) => ({
    month: key,
    label,
    merchants: merchants.filter((user) => monthOf(user.createdAt) === key).length,
    suppliers: db.suppliers.filter((supplier) => monthOf(supplier.createdAt) === key).length,
  }));
}

/** Every order status with its count, in lifecycle order. */
export const ordersByStatus = (orders) =>
  ORDER_STATUS_ORDER.map((status) => ({
    status,
    label: ORDER_STATUSES[status].label,
    count: orders.filter((order) => order.status === status).length,
  }));

/** Suppliers ranked by revenue (delivered orders), then order count. */
export function topSuppliers(db, orders, limit = 5) {
  const rows = db.suppliers
    .map((supplier) => {
      const own = orders.filter((order) => order.supplierId === supplier.id);
      return { id: supplier.id, name: supplier.name, orders: own.length, revenue: computeRevenue(own) };
    })
    .filter((row) => row.orders > 0);
  return rows.sort((a, b) => b.revenue - a.revenue || b.orders - a.orders).slice(0, limit);
}

/** Categories ranked by revenue (delivered order lines). */
export function topCategories(db, orders, limit = 5) {
  const productCategory = new Map(db.products.map((product) => [product.id, product.category]));
  const totals = new Map();
  orders
    .filter((order) => REVENUE_STATUSES.includes(order.status))
    .forEach((order) =>
      order.lines.forEach((line) => {
        const id = productCategory.get(line.productId);
        const current = totals.get(id) ?? { revenue: 0, units: 0 };
        totals.set(id, { revenue: current.revenue + line.lineTotal, units: current.units + line.quantity });
      })
    );
  return db.categories
    .filter((category) => totals.has(category.id))
    .map((category) => ({ id: category.id, name: category.name, revenue: round2(totals.get(category.id).revenue), units: totals.get(category.id).units }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

/** Orders per merchant city, most first. */
export function ordersByCity(orders, limit = 8) {
  const counts = orders.reduce((map, order) => map.set(order.city, (map.get(order.city) ?? 0) + 1), new Map());
  return [...counts.entries()]
    .map(([city, count]) => ({ city, orders: count }))
    .sort((a, b) => b.orders - a.orders || a.city.localeCompare(b.city, 'fr'))
    .slice(0, limit);
}

/**
 * Recent platform events, newest first, built from the data itself:
 * orders placed and closed, registrations, supplier decisions, account
 * suspensions. [{ id, type, at, title, detail, to }]
 */
export function recentActivity(db, limit = 10) {
  const events = [];
  // Deleted accounts keep their names on their orders (deletedMerchant / deletedSupplier).
  const merchantName = (order) =>
    db.users.find((user) => user.id === order.merchantId)?.businessName ?? order.deletedMerchant?.businessName ?? 'Un commerçant';
  const supplierName = (order) =>
    db.suppliers.find((supplier) => supplier.id === order.supplierId)?.name ?? order.deletedSupplier?.name ?? 'Un fournisseur';

  db.orders.forEach((order) => {
    events.push({
      id: `${order.id}-created`,
      type: 'order',
      at: order.createdAt,
      title: `Nouvelle commande ${order.id}`,
      detail: `${merchantName(order)} chez ${supplierName(order)}`,
      to: `/admin/commandes?commande=${order.id}`,
    });
    const last = order.history[order.history.length - 1];
    if (['DELIVERED', 'REFUSED', 'CANCELLED'].includes(last.status)) {
      events.push({
        id: `${order.id}-${last.status}`,
        type: last.status === 'DELIVERED' ? 'order-delivered' : 'order-closed',
        at: last.at,
        title: `Commande ${order.id} ${ORDER_STATUSES[last.status].label.toLowerCase()}`,
        detail: supplierName(order),
        to: `/admin/commandes?commande=${order.id}`,
      });
    }
  });

  const SUPPLIER_EVENTS = {
    PENDING: ['supplier-request', 'Demande fournisseur'],
    APPROVED: ['supplier-approved', 'Fournisseur approuvé'],
    REJECTED: ['supplier-rejected', 'Demande fournisseur rejetée'],
    SUSPENDED: ['supplier-suspended', 'Fournisseur suspendu'],
  };
  db.suppliers.forEach((supplier) =>
    supplier.history.forEach((step, index) => {
      const reactivated = step.status === 'APPROVED' && supplier.history[index - 1]?.status === 'SUSPENDED';
      const [type, title] = reactivated ? ['supplier-reactivated', 'Fournisseur réactivé'] : SUPPLIER_EVENTS[step.status];
      events.push({
        id: `${supplier.id}-${index}`,
        type,
        at: step.at,
        title,
        detail: `${supplier.name} (${supplier.city})`,
        to: `/admin/fournisseurs?fournisseur=${supplier.id}`,
      });
    })
  );

  // Product moderation (the catalogue's initial products have no PENDING step).
  const PRODUCT_EVENTS = {
    PENDING: ['product-submitted', 'Nouveau produit à valider'],
    PUBLISHED: ['product-approved', 'Produit publié'],
    REJECTED: ['product-rejected', 'Produit refusé'],
  };
  db.products
    .filter((product) => product.history?.[0]?.status === 'PENDING')
    .forEach((product) =>
      product.history.forEach((step, index) => {
        const [type, title] = PRODUCT_EVENTS[step.status];
        events.push({
          id: `${product.id}-${index}`,
          type,
          at: step.at,
          title,
          detail: `${product.name}, ${supplierName(product)}`,
          to: `/admin/produits?produit=${product.id}`,
        });
      })
    );

  db.users
    .filter((user) => user.role === ROLE_KEYS.merchant)
    .forEach((user) => {
      events.push({
        id: `${user.id}-created`,
        type: 'merchant',
        at: user.createdAt,
        title: 'Nouveau commerçant',
        detail: `${user.businessName} (${user.city})`,
        to: `/admin/utilisateurs?compte=${user.id}`,
      });
      user.history.forEach((step, index) =>
        events.push({
          id: `${user.id}-${index}`,
          type: step.status === 'SUSPENDED' ? 'account-suspended' : 'account-reactivated',
          at: step.at,
          title: step.status === 'SUSPENDED' ? 'Compte suspendu' : 'Compte réactivé',
          detail: user.businessName,
          to: `/admin/utilisateurs?compte=${user.id}`,
        })
      );
    });

  return events.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

/** Everything the dashboard home shows. */
export function dashboardData(db, now = new Date()) {
  const months = lastMonths(now, 6);
  return {
    kpis: computeKpis(db, now),
    summary: summarizeOrders(db.orders),
    ordersPerMonth: ordersPerMonth(db.orders, months),
    registrationsPerMonth: registrationsPerMonth(db, months),
    ordersByStatus: ordersByStatus(db.orders),
    activity: recentActivity(db, 10),
  };
}

/** Headline figures for a set of orders: revenue, count, average delivered order, closed share. */
export function periodFigures(orders) {
  const summary = summarizeOrders(orders);
  return {
    revenue: summary.revenue,
    orders: summary.total,
    averageOrder: summary.delivered ? round2(summary.revenue / summary.delivered) : 0,
    // Share of refused or cancelled orders, in % (one decimal).
    closedRate: summary.total ? Math.round((summary.closed / summary.total) * 1000) / 10 : 0,
    activeMerchants: new Set(orders.map((order) => order.merchantId)).size,
  };
}

/**
 * Orders placed between `from` and `to`, and their headline figures
 * compared with the period of the same length just before.
 */
function comparePeriods(allOrders, from, to) {
  const orders = allOrders.filter((order) => inRange(order.createdAt, from, to));
  const previousFrom = new Date(from.getTime() - (to.getTime() - from.getTime()));
  const previousOrders = allOrders.filter((order) => {
    const time = Date.parse(order.createdAt);
    return time >= previousFrom.getTime() && time < from.getTime();
  });
  const current = periodFigures(orders);
  const previous = periodFigures(previousOrders);
  const figures = Object.fromEntries(
    Object.entries(current).map(([key, value]) => [
      key,
      { value, previous: previous[key], trend: previousOrders.length ? trend(value, previous[key]) : null },
    ])
  );
  return { orders, figures };
}

/**
 * The Statistiques page for a date range (orders placed between `from` and
 * `to`). `figures` compares with the period of the same length just before.
 */
export function statisticsData(db, { from, to }) {
  const { orders, figures } = comparePeriods(db.orders, from, to);
  const months = monthsBetween(from, to);
  return {
    range: { from: from.toISOString(), to: to.toISOString() },
    summary: summarizeOrders(orders),
    figures,
    counts: {
      suppliers: db.suppliers.filter((supplier) => supplier.status === 'APPROVED').length,
      merchants: db.users.filter((user) => user.role === ROLE_KEYS.merchant).length,
      products: db.products.length,
      orders: orders.length,
    },
    perMonth: ordersPerMonth(orders, months),
    registrationsPerMonth: registrationsPerMonth(db, months),
    topSuppliers: topSuppliers(db, orders),
    topCategories: topCategories(db, orders),
    ordersByCity: ordersByCity(orders),
    ordersByStatus: ordersByStatus(orders),
  };
}

// ── Supplier space ───────────────────────────────────────────────────────

/** Products ranked by delivered revenue: [{ id, name, units, revenue }] (names frozen on the lines). */
export function topProducts(orders, limit = 5) {
  const totals = new Map();
  orders
    .filter((order) => REVENUE_STATUSES.includes(order.status))
    .forEach((order) =>
      order.lines.forEach((line) => {
        const current = totals.get(line.productId) ?? { id: line.productId, name: line.productName, units: 0, revenue: 0 };
        totals.set(line.productId, { ...current, units: current.units + line.quantity, revenue: current.revenue + line.lineTotal });
      })
    );
  return [...totals.values()]
    .map((row) => ({ ...row, revenue: round2(row.revenue) }))
    .sort((a, b) => b.revenue - a.revenue || b.units - a.units)
    .slice(0, limit);
}

/** Merchants ranked by delivered revenue, then order count: [{ id, name, city, orders, revenue }]. */
export function topMerchants(db, orders, limit = 5) {
  const byMerchant = new Map();
  orders.forEach((order) => byMerchant.set(order.merchantId, [...(byMerchant.get(order.merchantId) ?? []), order]));
  return [...byMerchant.entries()]
    .map(([id, own]) => {
      const merchant = db.users.find((user) => user.id === id);
      return {
        id,
        name: merchant?.businessName ?? own[0].deletedMerchant?.businessName ?? 'Compte supprimé',
        city: own[0].city,
        orders: own.length,
        revenue: computeRevenue(own),
      };
    })
    .sort((a, b) => b.revenue - a.revenue || b.orders - a.orders)
    .slice(0, limit);
}

/** The supplier's dashboard home: its own orders and products only. */
export function supplierDashboardData(db, supplierId, now = new Date()) {
  const orders = db.orders.filter((order) => order.supplierId === supplierId);
  const products = db.products.filter((product) => product.supplierId === supplierId);
  const last30 = comparePeriods(orders, new Date(now.getTime() - 30 * DAY), now);
  const summary = summarizeOrders(orders);
  const countProducts = (status) => products.filter((product) => product.status === status).length;
  return {
    kpis: {
      revenue: last30.figures.revenue,
      orders: last30.figures.orders,
      ordersToHandle: { value: summary.pending },
      inProgress: { value: summary.inProgress },
      publishedProducts: { value: countProducts('PUBLISHED') },
      pendingProducts: { value: countProducts('PENDING') },
      rejectedProducts: { value: countProducts('REJECTED') },
    },
    summary,
    ordersPerMonth: ordersPerMonth(orders, lastMonths(now, 6)),
    ordersByStatus: ordersByStatus(orders),
    topProducts: topProducts(orders, 5),
  };
}

/** The supplier's Statistiques page for a date range, compared with the period before. */
export function supplierStatisticsData(db, supplierId, { from, to }) {
  const { orders, figures } = comparePeriods(
    db.orders.filter((order) => order.supplierId === supplierId),
    from,
    to
  );
  return {
    range: { from: from.toISOString(), to: to.toISOString() },
    summary: summarizeOrders(orders),
    figures,
    perMonth: ordersPerMonth(orders, monthsBetween(from, to)),
    ordersByStatus: ordersByStatus(orders),
    topProducts: topProducts(orders, 8),
    topMerchants: topMerchants(db, orders, 8),
    ordersByCity: ordersByCity(orders),
  };
}

/**
 * The merchant's dashboard home: its own orders only. Spending counts
 * delivered orders (the same rule as revenue on the other side).
 */
export function merchantDashboardData(db, merchantId, now = new Date()) {
  const orders = db.orders.filter((order) => order.merchantId === merchantId);
  const last30 = comparePeriods(orders, new Date(now.getTime() - 30 * DAY), now);
  const summary = summarizeOrders(orders);
  const bySupplier = new Map();
  orders
    .filter((order) => REVENUE_STATUSES.includes(order.status))
    .forEach((order) => {
      const entry = bySupplier.get(order.supplierId) ?? { id: order.supplierId, orders: 0, spent: 0 };
      entry.orders += 1;
      entry.spent = Math.round((entry.spent + order.total) * 100) / 100;
      bySupplier.set(order.supplierId, entry);
    });
  const topSuppliersOfMerchant = [...bySupplier.values()]
    .map((entry) => {
      const supplier = db.suppliers.find((item) => item.id === entry.id);
      return { ...entry, name: supplier?.name ?? 'Fournisseur supprimé', city: supplier?.city ?? '', public: supplier?.status === 'APPROVED' };
    })
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);
  return {
    kpis: {
      spent: last30.figures.revenue,
      orders: last30.figures.orders,
      pending: { value: summary.pending },
      inProgress: { value: summary.inProgress },
      suppliers: { value: new Set(orders.map((order) => order.supplierId)).size },
    },
    summary,
    spentPerMonth: ordersPerMonth(orders, lastMonths(now, 6)),
    topSuppliers: topSuppliersOfMerchant,
  };
}
