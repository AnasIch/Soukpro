// The signed-in account (any role): read it, edit the profile, change the
// password; a merchant also keeps its delivery address here. The
// Paramètres pages of every area use it.
import { isEmail, isMoroccanPhone, rules } from 'utils/validation';
import { request } from './api';
import { publicUser } from './authService';
import { ServiceError } from './errors';
import { requireMerchant } from './mock/mutations';
import { cleanDelivery } from './rules';
import { updateDb } from './mock/db';
import { getSessionUser } from './session';

/** The signed-in account, read again from the database. */
function currentAccount(db) {
  const sessionUser = getSessionUser();
  const account = sessionUser && db.users.find((user) => user.id === sessionUser.id);
  if (!account) throw new ServiceError('unauthorized', 'Votre session a expiré. Reconnectez-vous.');
  return account;
}

/** GET /me */
export function getMyAccount() {
  return request({ path: '/me', mock: (db) => publicUser(db, currentAccount(db)) });
}

/** PATCH /me { name, email, phone } → the updated user. */
export function updateMyProfile(values) {
  return request({
    method: 'PATCH',
    path: '/me',
    body: values,
    mock: (db) => {
      const account = currentAccount(db);
      const name = String(values.name ?? '').trim().replace(/\s+/g, ' ');
      const email = String(values.email ?? '').trim().toLowerCase();
      const phone = String(values.phone ?? '').trim();
      if (name.length < 2) throw new ServiceError('validation', 'Saisissez votre nom complet.');
      if (!isEmail(email)) throw new ServiceError('validation', 'Saisissez une adresse email valide (ex. nom@entreprise.ma).');
      if (phone && !isMoroccanPhone(phone)) throw new ServiceError('validation', 'Saisissez un numéro marocain valide (ex. 06 12 34 56 78).');
      if (db.users.some((user) => user.id !== account.id && user.email.toLowerCase() === email)) {
        throw new ServiceError('email_taken', 'Un autre compte utilise déjà cette adresse email.');
      }
      const updated = { ...account, name, email, phone };
      const next = updateDb((current) => ({
        ...current,
        users: current.users.map((user) => (user.id === account.id ? updated : user)),
      }));
      return publicUser(next, updated);
    },
  });
}

/** POST /me/password { currentPassword, newPassword } */
export function changeMyPassword({ currentPassword, newPassword }) {
  return request({
    method: 'POST',
    path: '/me/password',
    body: { currentPassword, newPassword },
    mock: (db) => {
      const account = currentAccount(db);
      if (account.password !== currentPassword) {
        throw new ServiceError('wrong_password', 'Le mot de passe actuel est incorrect.');
      }
      const message = rules.password()(newPassword);
      if (!newPassword || message) throw new ServiceError('validation', message || 'Choisissez un nouveau mot de passe.');
      if (newPassword === currentPassword) {
        throw new ServiceError('validation', 'Le nouveau mot de passe doit être différent de l’actuel.');
      }
      updateDb((current) => ({
        ...current,
        users: current.users.map((user) => (user.id === account.id ? { ...user, password: newPassword } : user)),
      }));
    },
  });
}

/** PUT /me/delivery { address, city, phone } → the updated user (merchants: proposed at each checkout). */
export function updateMyDelivery(values) {
  return request({
    method: 'PUT',
    path: '/me/delivery',
    body: values,
    mock: (db) => {
      const account = requireMerchant(db, getSessionUser());
      const delivery = cleanDelivery(values);
      const updated = { ...account, delivery };
      const next = updateDb((current) => ({
        ...current,
        users: current.users.map((user) => (user.id === account.id ? updated : user)),
      }));
      return publicUser(next, updated);
    },
  });
}
