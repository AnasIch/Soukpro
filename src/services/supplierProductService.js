// Products of the signed-in supplier: list, propose, edit, delete.
// A new product is PENDING until an admin publishes it. Editing price,
// minimum quantity or stock applies at once; any other change sends the
// product back to the admin (PENDING, hidden from the site until then).
// Rules: services/rules.js.
import { REVENUE_STATUSES } from 'data/orderStatuses';
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { addNotification, nowIso, requireSupplier } from './mock/mutations';
import { canSupplierSell, cleanProductValues, isProductPublic, needsReview } from './rules';
import { getSessionUser } from './session';
import { getPriceTiers } from 'utils/format';
import { uniqueSlug } from 'utils/slug';

const STATUS_NOTES = {
  PENDING: 'En attente de validation par SoukPro',
  REJECTED: 'Refusé : corrigez-le puis renvoyez-le',
};

/** A product as its supplier sees it: visibility, why it is hidden, and its sales. */
function toSupplierProduct(db, supplier, product) {
  const category = db.categories.find((item) => item.id === product.category);
  const visible = isProductPublic(product, supplier);
  const orders = db.orders.filter((order) => order.supplierId === supplier.id && order.lines.some((line) => line.productId === product.id));
  // Sales = lines of delivered orders only (same rule as the revenue).
  const deliveredLines = orders
    .filter((order) => REVENUE_STATUSES.includes(order.status))
    .flatMap((order) => order.lines.filter((line) => line.productId === product.id));
  return {
    ...product,
    categoryName: category?.name ?? 'Sans catégorie',
    priceTiers: getPriceTiers(product),
    visible,
    hiddenReason: visible ? null : STATUS_NOTES[product.status] ?? 'Votre compte fournisseur n’est pas encore validé',
    orderCount: orders.length,
    unitsSold: deliveredLines.reduce((sum, line) => sum + line.quantity, 0),
    revenue: Math.round(deliveredLines.reduce((sum, line) => sum + line.lineTotal, 0) * 100) / 100,
  };
}

function findOwnProduct(db, supplierId, id) {
  const product = db.products.find((item) => item.id === id && item.supplierId === supplierId);
  if (!product) throw new ServiceError('not_found', 'Produit introuvable.');
  return product;
}

function requireSeller(supplier) {
  if (!canSupplierSell(supplier)) {
    throw new ServiceError('supplier_not_approved', 'Vous pourrez proposer des produits dès que SoukPro aura validé votre compte.');
  }
}

/** The admins are asked to review a product (new or changed). */
const askReview = (db, supplier, product, changed) =>
  addNotification(db, {
    recipient: 'admin',
    type: 'PRODUCT_REVIEW',
    title: changed ? 'Produit modifié à valider' : 'Nouveau produit à valider',
    message: `${supplier.name} ${changed ? 'a modifié' : 'propose'} « ${product.name} ».`,
    productId: product.id,
  });

/** GET /supplier/products → the supplier's products, newest first. */
export function listMyProducts() {
  return request({
    path: '/supplier/products',
    mock: (db) => {
      const { supplier } = requireSupplier(db, getSessionUser());
      return db.products
        .filter((product) => product.supplierId === supplier.id)
        .map((product) => toSupplierProduct(db, supplier, product))
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    },
  });
}

/** GET /supplier/products/:id */
export function getMyProduct(id) {
  return request({
    path: `/supplier/products/${id}`,
    mock: (db) => {
      const { supplier } = requireSupplier(db, getSessionUser());
      return toSupplierProduct(db, supplier, findOwnProduct(db, supplier.id, id));
    },
  });
}

/** POST /supplier/products → the new product, PENDING until an admin publishes it. */
export function createMyProduct(values) {
  return request({
    method: 'POST',
    path: '/supplier/products',
    body: values,
    mock: () => {
      let result;
      updateDb((db) => {
        const { supplier } = requireSupplier(db, getSessionUser());
        requireSeller(supplier);
        const clean = cleanProductValues(values, db.categories);
        const at = nowIso();
        const product = {
          id: uniqueSlug(clean.name, db.products.map((item) => item.id)),
          ...clean,
          supplierId: supplier.id,
          rating: 0,
          reviewCount: 0,
          sales: 0,
          featured: false,
          status: 'PENDING',
          rejectionReason: null,
          createdAt: at,
          history: [{ status: 'PENDING', at }],
        };
        const next = askReview({ ...db, products: [...db.products, product] }, supplier, product, false);
        result = toSupplierProduct(next, supplier, product);
        return next;
      });
      return result;
    },
  });
}

/**
 * PUT /supplier/products/:id → { product, sentToReview }. `sentToReview`
 * is true when the change needs a new validation (the product is then
 * PENDING and hidden from the site). A refused product always goes back
 * to review once edited.
 */
export function updateMyProduct(id, values) {
  return request({
    method: 'PUT',
    path: `/supplier/products/${id}`,
    body: values,
    mock: () => {
      let result;
      updateDb((db) => {
        const { supplier } = requireSupplier(db, getSessionUser());
        requireSeller(supplier);
        const product = findOwnProduct(db, supplier.id, id);
        const clean = cleanProductValues(values, db.categories);
        const sentToReview = product.status === 'REJECTED' || (product.status === 'PUBLISHED' && needsReview(product, clean));
        const updated = {
          ...product,
          ...clean,
          ...(sentToReview && {
            status: 'PENDING',
            rejectionReason: null,
            history: [...(product.history ?? []), { status: 'PENDING', at: nowIso() }],
          }),
          updatedAt: nowIso(),
        };
        let next = { ...db, products: db.products.map((item) => (item.id === id ? updated : item)) };
        if (sentToReview) next = askReview(next, supplier, updated, true);
        result = { product: toSupplierProduct(next, supplier, updated), sentToReview };
        return next;
      });
      return result;
    },
  });
}

/** DELETE /supplier/products/:id: off the site at once; orders keep their lines (name and price are frozen on them). */
export function deleteMyProduct(id) {
  return request({
    method: 'DELETE',
    path: `/supplier/products/${id}`,
    mock: () => {
      updateDb((db) => {
        const { supplier } = requireSupplier(db, getSessionUser());
        findOwnProduct(db, supplier.id, id);
        return {
          ...db,
          products: db.products.filter((item) => item.id !== id),
          // The admins no longer need to review it.
          notifications: db.notifications.filter((notification) => notification.recipient !== 'admin' || notification.productId !== id),
        };
      });
    },
  });
}

/** GET /supplier/categories → [{ value, label }] for the product form. */
export function listCategoryOptions() {
  return request({
    path: '/supplier/categories',
    mock: (db) => {
      requireSupplier(db, getSessionUser());
      return db.categories
        .map((category) => ({ value: category.id, label: category.name }))
        .sort((a, b) => a.label.localeCompare(b.label, 'fr'));
    },
  });
}
