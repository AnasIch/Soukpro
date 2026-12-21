// Business rules of the marketplace, as pure functions. The mock services
// enforce them today; the Spring Boot API will enforce the same rules
// server-side. Tested in rules.test.js.
import { ORDER_STATUS_GROUPS, REVENUE_STATUSES } from 'data/orderStatuses';
import { PAYMENT_METHODS } from 'data/payment';
import { formatQuantity } from 'utils/format';
import { isMoroccanPhone } from 'utils/validation';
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

/**
 * What the supplier does with its own orders, from which statuses, and
 * the result. Refusing and cancelling need a reason (sent to the merchant).
 *   PENDING → accept → ACCEPTED → prepare → PREPARING → ship → SHIPPED → deliver → DELIVERED
 *   PENDING → refuse → REFUSED · ACCEPTED | PREPARING → cancel → CANCELLED
 */
export const ORDER_ACTIONS = {
  accept: { from: ['PENDING'], to: 'ACCEPTED', label: 'Accepter' },
  refuse: { from: ['PENDING'], to: 'REFUSED', label: 'Refuser', needsReason: true },
  prepare: { from: ['ACCEPTED'], to: 'PREPARING', label: 'Passer en préparation' },
  ship: { from: ['PREPARING'], to: 'SHIPPED', label: 'Marquer comme expédiée' },
  deliver: { from: ['SHIPPED'], to: 'DELIVERED', label: 'Marquer comme livrée' },
  cancel: { from: ['ACCEPTED', 'PREPARING'], to: 'CANCELLED', label: 'Annuler la commande', needsReason: true },
};

/** The actions the supplier can take on an order in `status`, in display order. */
export const orderActionsFor = (status) => Object.keys(ORDER_ACTIONS).filter((action) => ORDER_ACTIONS[action].from.includes(status));

/** The order's next status, or a ServiceError when the action is not allowed. */
export function nextOrderStatus(status, action, { reason } = {}) {
  if (!ORDER_ACTIONS[action]?.from.includes(status)) {
    throw new ServiceError('invalid_transition', 'Cette commande a changé de statut entre-temps. Rechargez la page.');
  }
  if (ORDER_ACTIONS[action].needsReason && String(reason ?? '').trim().length < 5) {
    throw new ServiceError('validation', 'Indiquez le motif au commerçant (5 caractères minimum).');
  }
  return ORDER_ACTIONS[action].to;
}

// ── Merchant: cart, checkout, cancellation ──────────────────────────────

/** Largest quantity of one product in a cart line (typing mistakes). */
export const CART_MAX_QUANTITY = 100000;
export const ORDER_NOTE_MAX = 500;

/**
 * Why a cart line cannot be ordered as it is, or null when it can:
 * { code: unavailable | out_of_stock | below_minimum | too_many, message }.
 * A product is orderable when it is public (published, approved supplier),
 * in stock, and the quantity is a whole number from its minimum.
 */
export function cartLineIssue(product, supplier, quantity) {
  if (!product || !isProductPublic(product, supplier)) {
    return { code: 'unavailable', message: 'Ce produit n’est plus proposé à la vente.' };
  }
  if (product.stock === 'out') return { code: 'out_of_stock', message: 'En rupture de stock chez le fournisseur.' };
  if (!Number.isInteger(quantity) || quantity < product.minQuantity) {
    return { code: 'below_minimum', message: `Minimum de commande : ${formatQuantity(product, product.minQuantity)}.` };
  }
  if (quantity > CART_MAX_QUANTITY) return { code: 'too_many', message: 'Quantité trop élevée : contactez le fournisseur.' };
  return null;
}

/** The merchant cancels on its own only while the supplier has not answered; afterwards it writes to the supplier. */
export const MERCHANT_CANCELLABLE = ['PENDING'];
export const canMerchantCancel = (status) => MERCHANT_CANCELLABLE.includes(status);

/** Delivery details of a checkout, cleaned, or a ServiceError. */
export function cleanDelivery(values = {}) {
  const address = String(values.address ?? '').trim().replace(/[ \t\r\n]+/g, ' ');
  const city = String(values.city ?? '').trim();
  const phone = String(values.phone ?? '').trim();
  if (address.length < 5) throw new ServiceError('validation', 'Indiquez l’adresse de livraison.');
  if (address.length > 160) throw new ServiceError('validation', 'L’adresse ne doit pas dépasser 160 caractères.');
  if (!city) throw new ServiceError('validation', 'Choisissez la ville de livraison.');
  if (!isMoroccanPhone(phone)) throw new ServiceError('validation', 'Saisissez un numéro marocain valide (ex. 06 12 34 56 78).');
  return { address, city, phone };
}

/** A payment method of data/payment.js, or a ServiceError. */
export function checkPaymentMethod(method) {
  if (!PAYMENT_METHODS[method]) throw new ServiceError('validation', 'Choisissez un mode de paiement.');
  return method;
}

/** The note to the supplier, trimmed, or a ServiceError when too long. */
export function cleanOrderNote(note) {
  const text = String(note ?? '').trim();
  if (text.length > ORDER_NOTE_MAX) throw new ServiceError('validation', `La note ne doit pas dépasser ${ORDER_NOTE_MAX} caractères.`);
  return text;
}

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

// ── Supplier products ────────────────────────────────────────────────────

/** Only an approved supplier can propose products. */
export const canSupplierSell = (supplier) => supplier?.status === 'APPROVED';

/**
 * Editing a product: these fields change at once, even on a published
 * product. Any other change (name, category, photo…) sends it back to the
 * admin for validation, hidden from the site until then.
 */
export const PRODUCT_LIVE_FIELDS = ['price', 'minQuantity', 'stock'];
export const PRODUCT_REVIEW_FIELDS = ['name', 'category', 'brand', 'unit', 'description', 'photo', 'alt'];
export const PRODUCT_STOCK_LEVELS = ['in_stock', 'low', 'out'];
/** Largest uploaded photo kept by the demo (characters of its data: URL, about 450 KB). */
export const PHOTO_MAX_LENGTH = 600000;

/** True when the change from `before` to `after` needs a new admin validation. */
export const needsReview = (before, after) =>
  PRODUCT_REVIEW_FIELDS.some((field) => (before[field] ?? '') !== (after[field] ?? ''));

/** Clean product values from a supplier form, or a ServiceError. `categories`: the existing ones. */
export function cleanProductValues(values, categories) {
  // Collapses ordinary spaces only: the non-breaking ones of the catalogue names ("– carton 12 × 1 L") stay.
  const text = (value) => String(value ?? '').trim().replace(/[ \t\r\n]+/g, ' ');
  const name = text(values.name);
  if (name.length < 3 || name.length > 120) throw new ServiceError('validation', 'Le nom doit faire entre 3 et 120 caractères.');
  if (!categories.some((category) => category.id === values.category)) throw new ServiceError('validation', 'Choisissez une catégorie.');
  const unit = text(values.unit).toLowerCase();
  if (!unit) throw new ServiceError('validation', 'Indiquez l’unité de vente (carton, sac, bidon…).');
  const price = Number(values.price);
  if (!Number.isFinite(price) || price <= 0 || price > 1000000) throw new ServiceError('validation', 'Indiquez un prix supérieur à 0 MAD.');
  const minQuantity = Number(values.minQuantity);
  if (!Number.isInteger(minQuantity) || minQuantity < 1 || minQuantity > 10000) {
    throw new ServiceError('validation', 'La quantité minimum est un nombre entier d’au moins 1.');
  }
  if (!PRODUCT_STOCK_LEVELS.includes(values.stock)) throw new ServiceError('validation', 'Choisissez l’état du stock.');
  const description = String(values.description ?? '').trim();
  if (description.length > 1000) throw new ServiceError('validation', 'La description ne doit pas dépasser 1 000 caractères.');
  if (!values.photo) throw new ServiceError('validation', 'Choisissez une photo.');
  // An uploaded photo (demo: a data: URL) must be an image and stay light.
  if (String(values.photo).startsWith('data:')) {
    if (!/^data:image\/(jpeg|png|webp);base64,/.test(values.photo)) throw new ServiceError('validation', 'Format de photo non accepté.');
    if (values.photo.length > PHOTO_MAX_LENGTH) throw new ServiceError('validation', 'Photo trop lourde : choisissez une image plus petite.');
  }
  return {
    name,
    category: values.category,
    brand: text(values.brand),
    unit,
    price: round2(price),
    minQuantity,
    stock: values.stock,
    description,
    photo: values.photo,
    alt: text(values.alt) || name,
  };
}

// ── Messages ─────────────────────────────────────────────────────────────

export const MESSAGE_MAX = 2000;

/** The message text, trimmed, or a ServiceError when it is empty or too long. */
export function cleanMessageBody(body) {
  const text = String(body ?? '').trim();
  if (!text) throw new ServiceError('validation', 'Écrivez votre message.');
  if (text.length > MESSAGE_MAX) throw new ServiceError('validation', `${MESSAGE_MAX} caractères au maximum.`);
  return text;
}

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
