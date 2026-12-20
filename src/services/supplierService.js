// Suppliers (admin): registration requests and account decisions.
// PENDING → APPROVED | REJECTED (reason required); APPROVED ⇄ SUSPENDED.
// A supplier that is not APPROVED has no public products (services/rules).
import { DEMO_PASSWORD, simulatedRequests } from 'data/accounts';
import { request } from './api';
import { updateDb } from './mock/db';
import { addSupplierRequest, applySupplierAction, findOrThrow, requireAdmin } from './mock/mutations';
import { computeRevenue, isProductPublic } from './rules';
import { getSessionUser } from './session';

function withStats(db, supplier) {
  const products = db.products.filter((product) => product.supplierId === supplier.id);
  const orders = db.orders.filter((order) => order.supplierId === supplier.id);
  const category = db.categories.find((item) => item.id === supplier.businessCategory);
  return {
    ...supplier,
    businessCategoryName: category?.name ?? '',
    productCount: products.length,
    publicProductCount: products.filter((product) => isProductPublic(product, supplier)).length,
    orderCount: orders.length,
    revenue: computeRevenue(orders),
    userId: db.users.find((user) => user.supplierId === supplier.id)?.id ?? null,
  };
}

/** GET /admin/suppliers → every supplier with its counts, newest request first. */
export function listSuppliers() {
  return request({
    path: '/admin/suppliers',
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return db.suppliers.map((supplier) => withStats(db, supplier)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  });
}

/** GET /admin/suppliers/:id */
export function getSupplier(id) {
  return request({
    path: `/admin/suppliers/${id}`,
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return withStats(db, findOrThrow(db.suppliers, id, 'Fournisseur'));
    },
  });
}

function decide(id, action, options) {
  let result;
  updateDb((db) => {
    requireAdmin(db, getSessionUser());
    const next = applySupplierAction(db, id, action, options);
    result = withStats(next, next.suppliers.find((supplier) => supplier.id === id));
    return next;
  });
  return result;
}

/** PATCH /admin/suppliers/:id/approve */
export const approveSupplier = (id) =>
  request({ method: 'PATCH', path: `/admin/suppliers/${id}/approve`, mock: () => decide(id, 'approve') });

/** PATCH /admin/suppliers/:id/reject { reason } (required) */
export const rejectSupplier = (id, reason) =>
  request({ method: 'PATCH', path: `/admin/suppliers/${id}/reject`, body: { reason }, mock: () => decide(id, 'reject', { reason }) });

/** PATCH /admin/suppliers/:id/suspend: its products leave the public catalogue. */
export const suspendSupplier = (id) =>
  request({ method: 'PATCH', path: `/admin/suppliers/${id}/suspend`, mock: () => decide(id, 'suspend') });

/** PATCH /admin/suppliers/:id/reactivate */
export const reactivateSupplier = (id) =>
  request({ method: 'PATCH', path: `/admin/suppliers/${id}/reactivate`, mock: () => decide(id, 'reactivate') });

let simulated = 0;

/**
 * Demo only: a new supplier registers, which notifies the admins
 * (Paramètres → "Simuler une nouvelle demande fournisseur").
 */
export function simulateSupplierRequest() {
  return request({
    method: 'POST',
    path: '/admin/demo/supplier-request',
    mock: () => {
      let created;
      updateDb((db) => {
        const template = simulatedRequests[simulated % simulatedRequests.length];
        simulated += 1;
        const result = addSupplierRequest(db, { ...template, email: null }, DEMO_PASSWORD);
        created = withStats(result.db, result.supplier);
        return result.db;
      });
      return created;
    },
  });
}

/** GET /admin/suppliers/pending/count (sidebar badge). */
export function countPendingSuppliers() {
  return request({
    path: '/admin/suppliers/pending/count',
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return db.suppliers.filter((supplier) => supplier.status === 'PENDING').length;
    },
  });
}
