// The merchant's cart and checkout. The cart itself lives in the browser
// (context/CartContext: { productId: quantity }); these calls read it
// against the live catalogue (current prices, availability) and turn it
// into orders: one order per supplier, each answered on its own.
import { formatPrice, getPriceTiers, unitPriceFor } from 'utils/format';
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { addNotification, nextOrderId, nowIso, requireMerchant } from './mock/mutations';
import { cartLineIssue, checkPaymentMethod, cleanDelivery, cleanOrderNote, orderTotal } from './rules';
import { getSessionUser } from './session';

const round2 = (value) => Math.round(value * 100) / 100;

/** `items` as [{ productId, quantity }], whatever the caller sent (object or list). */
function normalizeItems(items) {
  const list = Array.isArray(items) ? items : Object.entries(items ?? {}).map(([productId, quantity]) => ({ productId, quantity }));
  return list.map((item) => ({ productId: String(item.productId), quantity: Number(item.quantity) }));
}

/**
 * The cart read against the database: lines grouped by supplier, with the
 * current tier price and what stops a line from being ordered.
 */
function readCart(db, items) {
  const groups = new Map();
  const missing = [];
  normalizeItems(items).forEach(({ productId, quantity }) => {
    const product = db.products.find((item) => item.id === productId);
    if (!product) {
      // Deleted since it was added: nothing left to show but the fact.
      missing.push({ productId, quantity, issue: cartLineIssue(null, null, quantity) });
      return;
    }
    const supplier = db.suppliers.find((item) => item.id === product.supplierId);
    const issue = cartLineIssue(product, supplier, quantity);
    const unitPrice = unitPriceFor(product, quantity);
    if (!groups.has(product.supplierId)) {
      groups.set(product.supplierId, {
        supplier: { id: product.supplierId, name: supplier?.name ?? 'Fournisseur', city: supplier?.city ?? '', responseTime: supplier?.responseTime ?? '' },
        lines: [],
      });
    }
    groups.get(product.supplierId).lines.push({
      productId,
      name: product.name,
      brand: product.brand,
      unit: product.unit,
      unitPlural: product.unitPlural,
      photo: product.photo,
      alt: product.alt,
      stock: product.stock,
      minQuantity: product.minQuantity,
      priceTiers: getPriceTiers(product),
      basePrice: product.price,
      quantity,
      unitPrice,
      lineTotal: round2(quantity * unitPrice),
      issue,
    });
  });

  const supplierGroups = [...groups.values()].map((group) => {
    const orderable = group.lines.filter((line) => !line.issue);
    return { ...group, total: orderTotal(orderable), orderable: orderable.length > 0, hasIssues: orderable.length < group.lines.length };
  });
  return {
    groups: supplierGroups,
    missing,
    total: round2(supplierGroups.reduce((sum, group) => sum + group.total, 0)),
    orderCount: supplierGroups.filter((group) => group.orderable).length,
    issueCount: missing.length + supplierGroups.reduce((sum, group) => sum + group.lines.filter((line) => line.issue).length, 0),
  };
}

/** POST /cart/preview { items } → the cart grouped by supplier, with current prices. Open to visitors. */
export function previewCart(items) {
  return request({
    method: 'POST',
    path: '/cart/preview',
    body: { items: normalizeItems(items) },
    mock: (db) => readCart(db, items),
  });
}

/**
 * POST /orders { items, delivery: { address, city, phone }, payment, note, saveDelivery }
 * → { orders: [{ id, supplierName, total, lineCount }] }.
 * Every line must be orderable: a cart that changed since it was shown is
 * refused (`cart_changed`) so the merchant sees the new prices first.
 * Each supplier is notified of its new order.
 */
export function placeOrder({ items, delivery, payment, note, saveDelivery = false }) {
  return request({
    method: 'POST',
    path: '/orders',
    body: { items: normalizeItems(items), delivery, payment, note, saveDelivery },
    mock: () => {
      let result;
      updateDb((db) => {
        const merchant = requireMerchant(db, getSessionUser(), 'Connectez-vous avec un compte commerçant pour commander.');
        const cart = readCart(db, items);
        if (!cart.groups.length && !cart.missing.length) throw new ServiceError('validation', 'Votre panier est vide.');
        if (cart.issueCount > 0) {
          throw new ServiceError('cart_changed', 'Certains produits de votre panier ont changé. Vérifiez votre panier avant de commander.');
        }
        const cleanAddress = cleanDelivery(delivery);
        const method = checkPaymentMethod(payment);
        const cleanNote = cleanOrderNote(note);

        const at = nowIso();
        let next = db;
        const placed = cart.groups.map((group) => {
          const lines = group.lines.map((line) => ({
            productId: line.productId,
            productName: line.name,
            unit: line.unit,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            lineTotal: line.lineTotal,
          }));
          const order = {
            id: nextOrderId(next),
            merchantId: merchant.id,
            supplierId: group.supplier.id,
            city: cleanAddress.city,
            delivery: cleanAddress,
            payment: method,
            note: cleanNote,
            lines,
            total: orderTotal(lines),
            status: 'PENDING',
            createdAt: at,
            history: [{ status: 'PENDING', at }],
          };
          next = { ...next, orders: [...next.orders, order] };
          const supplierAccount = next.users.find((user) => user.supplierId === group.supplier.id);
          if (supplierAccount) {
            next = addNotification(next, {
              recipient: supplierAccount.id,
              type: 'NEW_ORDER',
              title: 'Nouvelle commande',
              message: `${merchant.businessName ?? merchant.name} (${cleanAddress.city}) a commandé ${lines.length} produit${lines.length > 1 ? 's' : ''} pour ${formatPrice(order.total)}.`,
              orderId: order.id,
            });
          }
          return { id: order.id, supplierId: group.supplier.id, supplierName: group.supplier.name, total: order.total, lineCount: lines.length };
        });

        if (saveDelivery) {
          next = { ...next, users: next.users.map((user) => (user.id === merchant.id ? { ...user, delivery: cleanAddress } : user)) };
        }
        result = { orders: placed, total: orderTotal(placed.map((order) => ({ quantity: 1, unitPrice: order.total }))) };
        return next;
      });
      return result;
    },
  });
}
