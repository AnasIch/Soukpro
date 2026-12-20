// Products (admin): read-only view of every supplier's offers, including
// the ones hidden from the public catalogue (and why).
import { request } from './api';
import { findOrThrow, requireAdmin } from './mock/mutations';
import { isProductPublic } from './rules';
import { getSessionUser } from './session';
import { getPriceTiers } from 'utils/format';

const HIDDEN_REASONS = {
  PENDING: 'Fournisseur en attente de validation',
  REJECTED: 'Fournisseur rejeté',
  SUSPENDED: 'Fournisseur suspendu',
};

function toAdminProduct(db, product) {
  const supplier = db.suppliers.find((item) => item.id === product.supplierId);
  const category = db.categories.find((item) => item.id === product.category);
  const tiers = getPriceTiers(product);
  const visible = isProductPublic(product, supplier);
  return {
    ...product,
    categoryName: category?.name ?? 'Sans catégorie',
    supplier: { id: supplier.id, name: supplier.name, city: supplier.city, status: supplier.status },
    priceTiers: tiers,
    priceMin: Math.min(...tiers.map((tier) => tier.price)),
    priceMax: Math.max(...tiers.map((tier) => tier.price)),
    visible,
    hiddenReason: visible ? null : HIDDEN_REASONS[supplier.status] ?? 'Produit non publié',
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
