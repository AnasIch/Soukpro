// In-app notifications. Admins share the 'admin' inbox (new supplier
// requests); other accounts get their own (e.g. a supplier's decision).
import { ROLE_KEYS } from 'data/accounts';
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { getSessionUser } from './session';

const inboxOf = (user) => {
  if (!user) throw new ServiceError('forbidden', 'Connectez-vous pour voir vos notifications.');
  return user.role === ROLE_KEYS.admin ? 'admin' : user.id;
};

/** GET /notifications → { items (newest first), unreadCount } */
export function listNotifications() {
  return request({
    path: '/notifications',
    mock: (db) => {
      const inbox = inboxOf(getSessionUser());
      const items = db.notifications
        .filter((notification) => notification.recipient === inbox)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return { items, unreadCount: items.filter((item) => !item.read).length };
    },
  });
}

function markRead(test) {
  const inbox = inboxOf(getSessionUser());
  updateDb((db) => ({
    ...db,
    notifications: db.notifications.map((item) => (item.recipient === inbox && test(item) ? { ...item, read: true } : item)),
  }));
}

/** PATCH /notifications/:id/read */
export const markNotificationRead = (id) =>
  request({ method: 'PATCH', path: `/notifications/${id}/read`, mock: () => markRead((item) => item.id === id) });

/** PATCH /notifications/read-all */
export const markAllNotificationsRead = () =>
  request({ method: 'PATCH', path: '/notifications/read-all', mock: () => markRead(() => true) });
