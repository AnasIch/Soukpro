// Orders (admin): read-only. One order per supplier at checkout; lines
// keep the product name and unit price of the day the order was placed.
import { request } from './api';
import { findOrThrow, requireAdmin } from './mock/mutations';
import { getSessionUser } from './session';

export function toAdminOrder(db, order) {
  const merchant = db.users.find((user) => user.id === order.merchantId);
  const supplier = db.suppliers.find((item) => item.id === order.supplierId);
  return {
    ...order,
    merchant: merchant
      ? { id: merchant.id, name: merchant.name, businessName: merchant.businessName ?? '', city: order.city }
      : { id: null, deleted: true, name: order.deletedMerchant?.name ?? 'Compte supprimé', businessName: order.deletedMerchant?.businessName ?? 'Compte supprimé', city: order.city },
    supplier: supplier
      ? { id: supplier.id, name: supplier.name, city: supplier.city ?? '' }
      : { id: null, deleted: true, name: order.deletedSupplier?.name ?? 'Fournisseur supprimé', city: order.deletedSupplier?.city ?? '' },
    lineCount: order.lines.length,
  };
}

/** GET /admin/orders → every order, newest first. */
export function listOrders() {
  return request({
    path: '/admin/orders',
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return db.orders.map((order) => toAdminOrder(db, order)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  });
}

/** GET /admin/orders/:id: lines and status timeline. */
export function getOrder(id) {
  return request({
    path: `/admin/orders/${id}`,
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return toAdminOrder(db, findOrThrow(db.orders, id, 'Commande'));
    },
  });
}
