// Accounts (admin): clients and suppliers, suspend and reactivate.
// A supplier account follows its supplier: suspending it suspends the
// supplier (its products leave the catalogue).
import { ROLE_KEYS } from 'data/accounts';
import { request } from './api';
import { publicUser } from './authService';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { applySupplierAction, findOrThrow, nowIso, requireAdmin } from './mock/mutations';
import { suspensionBlockReason } from './rules';
import { getSessionUser } from './session';

const withStats = (db, user) => {
  const orders = user.role === ROLE_KEYS.merchant ? db.orders.filter((order) => order.merchantId === user.id) : [];
  return { ...publicUser(db, user), orderCount: orders.length };
};

/** GET /admin/users → every account, newest first, without passwords. */
export function listUsers() {
  return request({
    path: '/admin/users',
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return db.users
        .map((user) => withStats(db, user))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
  });
}

/** GET /admin/users/:id */
export function getUser(id) {
  return request({
    path: `/admin/users/${id}`,
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return withStats(db, findOrThrow(db.users, id, 'Compte'));
    },
  });
}

function setUserStatus(id, nextStatus) {
  let result;
  updateDb((db) => {
    const actor = requireAdmin(db, getSessionUser());
    const target = findOrThrow(db.users, id, 'Compte');
    if (nextStatus === 'SUSPENDED') {
      const reason = suspensionBlockReason(actor, target);
      if (reason) throw new ServiceError('forbidden', reason);
    }
    let next;
    if (target.role === ROLE_KEYS.supplier) {
      next = applySupplierAction(db, target.supplierId, nextStatus === 'SUSPENDED' ? 'suspend' : 'reactivate');
    } else {
      if (target.status === nextStatus) {
        throw new ServiceError('invalid_transition', nextStatus === 'SUSPENDED' ? 'Ce compte est déjà suspendu.' : 'Ce compte est déjà actif.');
      }
      const updated = { ...target, status: nextStatus, history: [...target.history, { status: nextStatus, at: nowIso(), by: actor.id }] };
      next = { ...db, users: db.users.map((user) => (user.id === id ? updated : user)) };
    }
    result = withStats(next, next.users.find((user) => user.id === id));
    return next;
  });
  return result;
}

/** PATCH /admin/users/:id/suspend: not yourself, never an admin. */
export function suspendUser(id) {
  return request({ method: 'PATCH', path: `/admin/users/${id}/suspend`, mock: () => setUserStatus(id, 'SUSPENDED') });
}

/** PATCH /admin/users/:id/reactivate */
export function reactivateUser(id) {
  return request({ method: 'PATCH', path: `/admin/users/${id}/reactivate`, mock: () => setUserStatus(id, 'ACTIVE') });
}
