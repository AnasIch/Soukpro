// Business rules of the marketplace, as pure functions. The mock services
// enforce them today; the Spring Boot API will enforce the same rules
// server-side. Tested in rules.test.js.
import { ORDER_STATUS_GROUPS, REVENUE_STATUSES } from 'data/orderStatuses';
import { ServiceError } from './errors';

// ── Suppliers ────────────────────────────────────────────────────────────

/** Admin decisions on a supplier: which statuses allow them, and the result. */
export const SUPPLIER_ACTIONS = {
  approve: { from: ['PENDING'], to: 'APPROVED' },
  reject: { from: ['PENDING'], to: 'REJECTED' },
  suspend: { from: ['APPROVED'], to: 'SUSPENDED' },
  reactivate: { from: ['SUSPENDED'], to: 'APPROVED' },
};

export const canApplySupplierAction = (status, action) => Boolean(SUPPLIER_ACTIONS[action]?.from.includes(status));

/** The supplier's next status, or a ServiceError when the action is not allowed from `status`. */
export function nextSupplierStatus(status, action, { reason } = {}) {
  if (!canApplySupplierAction(status, action)) {
    throw new ServiceError('invalid_transition', 'Cette action n’est pas possible pour le statut actuel du fournisseur.');
  }
  if (action === 'reject' && !reason?.trim()) {
    throw new ServiceError('validation', 'Indiquez le motif du rejet.');
  }
  return SUPPLIER_ACTIONS[action].to;
}

// ── Products (moderation) ────────────────────────────────────────────────

/** PENDING → PUBLISHED (approve) | REJECTED (reject, reason required). */
export const PRODUCT_ACTIONS = {
  approve: { from: ['PENDING'], to: 'PUBLISHED' },
  reject: { from: ['PENDING'], to: 'REJECTED' },
};

export const canApplyProductAction = (status, action) => Boolean(PRODUCT_ACTIONS[action]?.from.includes(status));

/** The product's next status, or a ServiceError when the action is not allowed. */
export function nextProductStatus(status, action, { reason } = {}) {
  if (!canApplyProductAction(status, action)) {
    throw new ServiceError('invalid_transition', 'Ce produit a déjà été traité.');
  }
  if (action === 'reject' && !reason?.trim()) {
    throw new ServiceError('validation', 'Indiquez le motif du refus.');
  }
  return PRODUCT_ACTIONS[action].to;
}

// ── Public catalogue ─────────────────────────────────────────────────────

/** Only approved suppliers appear on the public site. */
export const isSupplierPublic = (supplier) => supplier?.status === 'APPROVED';

/** A product is public when an admin approved it (PUBLISHED) and its supplier is approved. */
export const isProductPublic = (product, supplier) => product.status === 'PUBLISHED' && isSupplierPublic(supplier);

// ── Orders ───────────────────────────────────────────────────────────────

const round2 = (value) => Math.round(value * 100) / 100;

/** Order total from its lines (quantity × frozen unit price). */
export const orderTotal = (lines) => round2(lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0));

/** Revenue (chiffre d'affaires): delivered orders only. */
export const computeRevenue = (orders) =>
  round2(orders.filter((order) => REVENUE_STATUSES.includes(order.status)).reduce((sum, order) => sum + order.total, 0));

/** Order counts per business group, and the revenue. */
export function summarizeOrders(orders) {
  const count = (statuses) => orders.filter((order) => statuses.includes(order.status)).length;
  return {
    total: orders.length,
    pending: count(ORDER_STATUS_GROUPS.pending),
    inProgress: count(ORDER_STATUS_GROUPS.inProgress),
    delivered: count(ORDER_STATUS_GROUPS.delivered),
    closed: count(ORDER_STATUS_GROUPS.closed),
    revenue: computeRevenue(orders),
  };
}

// ── Categories ───────────────────────────────────────────────────────────

/** Case-, accent- and space-insensitive key: "  Épices " = "epices". */
export const normalizeName = (name) =>
  String(name ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

/** Error message for a category name, or '' when it is valid and unique. */
export function validateCategoryName(name, categories, ignoreId) {
  const trimmed = String(name ?? '').trim();
  if (trimmed.length < 2) return 'Le nom doit contenir au moins 2 caractères.';
  if (trimmed.length > 60) return 'Le nom ne doit pas dépasser 60 caractères.';
  const key = normalizeName(trimmed);
  const taken = categories.some((category) => category.id !== ignoreId && normalizeName(category.name) === key);
  return taken ? 'Une catégorie porte déjà ce nom.' : '';
}

/** A category that still has products cannot be deleted. */
export const canDeleteCategory = (categoryId, products) => !products.some((product) => product.category === categoryId);

// ── Accounts ─────────────────────────────────────────────────────────────

/** '' when `actor` may suspend `target`, otherwise the reason. */
export function suspensionBlockReason(actor, target) {
  if (!actor || actor.role !== 'admin') return 'Seul un administrateur peut suspendre un compte.';
  if (actor.id === target.id) return 'Vous ne pouvez pas suspendre votre propre compte.';
  if (target.role === 'admin') return 'Un administrateur ne peut pas être suspendu.';
  return '';
}

/** '' when `actor` may delete `target`, otherwise the reason. */
export function deletionBlockReason(actor, target) {
  if (!actor || actor.role !== 'admin') return 'Seul un administrateur peut supprimer un compte.';
  if (actor.id === target.id) return 'Vous ne pouvez pas supprimer votre propre compte.';
  if (target.role === 'admin') return 'Un administrateur ne peut pas être supprimé.';
  return '';
}
