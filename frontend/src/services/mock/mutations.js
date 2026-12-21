// Changes to the demo database shared by several mock services. Each
// function takes the database and returns the next one (no mutation), and
// throws a ServiceError when a business rule refuses the change.
import { ROLE_KEYS } from 'data/accounts';
import { ServiceError } from 'services/errors';
import { nextSupplierStatus } from 'services/rules';
import { uniqueSlug } from 'utils/slug';

const nowIso = () => new Date().toISOString();
let sequence = 0;
const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${(sequence += 1)}`;

export const findOrThrow = (list, id, label) => {
  const item = list.find((candidate) => candidate.id === id);
  if (!item) throw new ServiceError('not_found', `${label} introuvable.`);
  return item;
};

/** Adds an in-app notification for `recipient` ('admin' or a user id). */
export function addNotification(db, notification) {
  return {
    ...db,
    notifications: [{ id: newId('n'), read: false, createdAt: nowIso(), ...notification }, ...db.notifications],
  };
}

const SUPPLIER_MESSAGES = {
  approve: { title: 'Compte fournisseur approuvé', message: 'Votre compte est validé : vous pouvez publier vos produits.' },
  reject: { title: 'Demande d’inscription refusée', message: (reason) => `Motif : ${reason}` },
  suspend: { title: 'Compte fournisseur suspendu', message: 'Vos produits ne sont plus visibles. Contactez le support SoukPro.' },
  reactivate: { title: 'Compte fournisseur réactivé', message: 'Vos produits sont de nouveau visibles dans le catalogue.' },
};

/** approve | reject (with `reason`) | suspend | reactivate a supplier, and notify it. */
export function applySupplierAction(db, supplierId, action, { reason } = {}) {
  const supplier = findOrThrow(db.suppliers, supplierId, 'Fournisseur');
  const status = nextSupplierStatus(supplier.status, action, { reason });
  const at = nowIso();
  const cleanReason = action === 'reject' ? reason.trim() : undefined;
  const updated = {
    ...supplier,
    status,
    verified: status === 'APPROVED' ? true : supplier.verified,
    rejectionReason: cleanReason ?? supplier.rejectionReason ?? null,
    history: [...supplier.history, { status, at, ...(cleanReason && { reason: cleanReason }) }],
  };
  const next = { ...db, suppliers: db.suppliers.map((item) => (item.id === supplierId ? updated : item)) };
  const copy = SUPPLIER_MESSAGES[action];
  const account = db.users.find((user) => user.supplierId === supplierId);
  return account
    ? addNotification(next, {
        recipient: account.id,
        type: 'SUPPLIER_STATUS',
        title: copy.title,
        message: typeof copy.message === 'function' ? copy.message(cleanReason) : copy.message,
        supplierId,
      })
    : next;
}

/**
 * A new supplier registration: a PENDING supplier, its account, and a
 * notification for the admins. Returns { db, supplier, user }.
 */
export function addSupplierRequest(db, values, password) {
  const email = values.email?.trim().toLowerCase() || null;
  if (email && db.users.some((user) => user.email.toLowerCase() === email)) {
    throw new ServiceError('email_taken', 'Un compte existe déjà avec cette adresse email.');
  }
  const id = uniqueSlug(values.name, db.suppliers.map((supplier) => supplier.id));
  const at = nowIso();
  const supplier = {
    id,
    name: values.name.trim(),
    city: values.city,
    region: values.region ?? '',
    since: new Date().getFullYear(),
    logoColor: 'primary',
    description: values.description?.trim() ?? '',
    businessCategory: values.businessCategory ?? '',
    contactName: values.contactName.trim(),
    phone: values.phone,
    address: values.address ?? '',
    email: email ?? `contact@${id}.demo.soukpro.ma`,
    verified: false,
    recommended: false,
    rating: 0,
    reviewCount: 0,
    responseTime: '< 24 h',
    status: 'PENDING',
    rejectionReason: null,
    createdAt: at,
    history: [{ status: 'PENDING', at }],
  };
  const user = {
    id: `u-s-${id}`,
    role: ROLE_KEYS.supplier,
    supplierId: id,
    name: supplier.contactName,
    businessName: supplier.name,
    email: supplier.email,
    phone: supplier.phone,
    city: supplier.city,
    password,
    createdAt: at,
    history: [],
  };
  const next = addNotification(
    { ...db, suppliers: [...db.suppliers, supplier], users: [...db.users, user] },
    {
      recipient: 'admin',
      type: 'SUPPLIER_REQUEST',
      title: 'Nouvelle demande fournisseur',
      message: `${supplier.name} (${supplier.city}) demande à vendre sur SoukPro.`,
      supplierId: id,
    }
  );
  return { db: next, supplier, user };
}

/**
 * The signed-in admin, read again from the database (a role change or a
 * deleted account takes effect at once). The real API does this check
 * server-side from the session.
 */
export function requireAdmin(db, sessionUser) {
  const actor = sessionUser && db.users.find((user) => user.id === sessionUser.id);
  if (!actor || actor.role !== ROLE_KEYS.admin) {
    throw new ServiceError('forbidden', 'Action réservée aux administrateurs.');
  }
  return actor;
}

/**
 * The signed-in supplier account and its company, read again from the
 * database. A suspended or rejected supplier is refused (it cannot sign in
 * either); a pending one can read its space but not sell yet.
 */
export function requireSupplier(db, sessionUser) {
  const account = sessionUser && db.users.find((user) => user.id === sessionUser.id);
  const supplier = account?.role === ROLE_KEYS.supplier && db.suppliers.find((item) => item.id === account.supplierId);
  if (!supplier) throw new ServiceError('forbidden', 'Espace réservé aux fournisseurs.');
  if (supplier.status === 'SUSPENDED' || supplier.status === 'REJECTED') {
    throw new ServiceError('forbidden', 'Votre compte fournisseur n’est pas actif. Contactez le support SoukPro.');
  }
  return { account, supplier };
}

/**
 * The signed-in merchant account, read again from the database. A
 * suspended merchant is refused (it cannot sign in either).
 */
export function requireMerchant(db, sessionUser, message = 'Espace réservé aux commerçants.') {
  const account = sessionUser && db.users.find((user) => user.id === sessionUser.id);
  if (!account || account.role !== ROLE_KEYS.merchant) throw new ServiceError('forbidden', message);
  if (account.status === 'SUSPENDED') throw new ServiceError('forbidden', 'Votre compte est suspendu. Contactez le support SoukPro.');
  return account;
}

/** The next order number: CMD-<yymm>-<sequence over all orders>. */
export function nextOrderId(db, date = new Date()) {
  const last = db.orders.reduce((max, order) => Math.max(max, Number(order.id.split('-')[2]) || 0), 0);
  const yymm = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}`;
  return `CMD-${yymm}-${String(last + 1).padStart(4, '0')}`;
}

export { newId, nowIso };
