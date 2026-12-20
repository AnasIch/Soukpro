// Products (admin): read-only view of every supplier's offers, including
// the ones hidden from the public catalogue (and why).
import { request } from './api';
import { updateDb } from './mock/db';
import { addNotification, findOrThrow, nowIso, requireAdmin } from './mock/mutations';
import { isProductPublic, nextProductStatus } from './rules';
import { getSessionUser } from './session';
import { getPriceTiers } from 'utils/format';

const HIDDEN_REASONS = {
  PENDING: 'Fournisseur en attente de validation',
  REJECTED: 'Fournisseur rejeté',
  SUSPENDED: 'Fournisseur suspendu',
};

const PRODUCT_HIDDEN_REASONS = {
  PENDING: 'En attente de votre validation',
  REJECTED: 'Refusé par l’administration',
};

function toAdminProduct(db, product) {
  const supplier = db.suppliers.find((item) => item.id === product.supplierId);
  const category = db.categories.find((item) => item.id === product.category);
  const tiers = getPriceTiers(product);
  const visible = isProductPublic(product, supplier);
  const orders = db.orders.filter((order) => order.lines.some((line) => line.productId === product.id));
  return {
    ...product,
    categoryName: category?.name ?? 'Sans catégorie',
    supplier: { id: supplier.id, name: supplier.name, city: supplier.city, status: supplier.status },
    priceTiers: tiers,
    priceMin: Math.min(...tiers.map((tier) => tier.price)),
    priceMax: Math.max(...tiers.map((tier) => tier.price)),
    visible,
    orderCount: orders.length,
    hiddenReason: visible ? null : PRODUCT_HIDDEN_REASONS[product.status] ?? HIDDEN_REASONS[supplier.status] ?? 'Produit non publié',
  };
}

/** GET /admin/products → every product, public or not. */
export function listProducts() {
  return request({
    path: '/admin/products',
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return db.products.map((product) => toAdminProduct(db, product));
    },
  });
}

/** GET /admin/products/:id */
export function getProduct(id) {
  return request({
    path: `/admin/products/${id}`,
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return toAdminProduct(db, findOrThrow(db.products, id, 'Produit'));
    },
  });
}

const DECISION_MESSAGES = {
  approve: { title: 'Produit publié', message: (product) => `« ${product.name} » est maintenant visible dans le catalogue.` },
  reject: {
    title: 'Produit refusé',
    message: (product, reason) => `« ${product.name} » n’a pas été publié. Motif : ${reason}`,
  },
};

function decide(id, action, { reason } = {}) {
  let result;
  updateDb((db) => {
    requireAdmin(db, getSessionUser());
    const product = findOrThrow(db.products, id, 'Produit');
    const status = nextProductStatus(product.status, action, { reason });
    const cleanReason = action === 'reject' ? reason.trim() : null;
    const updated = {
      ...product,
      status,
      rejectionReason: cleanReason,
      history: [...(product.history ?? []), { status, at: nowIso(), ...(cleanReason && { reason: cleanReason }) }],
    };
    let next = { ...db, products: db.products.map((item) => (item.id === id ? updated : item)) };
    // The supplier is told the decision (and the reason) in its inbox.
    const account = db.users.find((user) => user.supplierId === product.supplierId);
    if (account) {
      const copy = DECISION_MESSAGES[action];
      next = addNotification(next, {
        recipient: account.id,
        type: 'PRODUCT_DECISION',
        title: copy.title,
        message: copy.message(product, cleanReason),
        productId: id,
      });
    }
    result = toAdminProduct(next, updated);
    return next;
  });
  return result;
}

/** PATCH /admin/products/:id/approve: the product goes on sale. */
export const approveProduct = (id) =>
  request({ method: 'PATCH', path: `/admin/products/${id}/approve`, mock: () => decide(id, 'approve') });

/** PATCH /admin/products/:id/reject { reason } (required, sent to the supplier). */
export const rejectProduct = (id, reason) =>
  request({ method: 'PATCH', path: `/admin/products/${id}/reject`, body: { reason }, mock: () => decide(id, 'reject', { reason }) });

/** GET /admin/products/pending/count (sidebar badge). */
export function countPendingProducts() {
  return request({
    path: '/admin/products/pending/count',
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return db.products.filter((product) => product.status === 'PENDING').length;
    },
  });
}

/**
 * DELETE /admin/products/:id: removes the product from the site and the
 * admin. Orders keep their lines (name and price are frozen on them). The
 * supplier is told in its inbox.
 */
export function deleteProduct(id) {
  return request({
    method: 'DELETE',
    path: `/admin/products/${id}`,
    mock: () => {
      updateDb((db) => {
        requireAdmin(db, getSessionUser());
        const product = findOrThrow(db.products, id, 'Produit');
        const next = {
          ...db,
          products: db.products.filter((item) => item.id !== id),
          notifications: db.notifications.filter((notification) => notification.recipient !== 'admin' || notification.productId !== id),
        };
        const account = db.users.find((user) => user.supplierId === product.supplierId);
        return account
          ? addNotification(next, {
              recipient: account.id,
              type: 'PRODUCT_DELETED',
              title: 'Produit supprimé',
              message: `« ${product.name} » a été retiré de SoukPro par l’administration.`,
            })
          : next;
      });
    },
  });
}
