// Authentication. Every function returns a Promise shaped like the future
// API (Spring Boot) so callers will not change when real endpoints replace
// the mocks. Accounts live in the demo store (services/mock/db).
import { DEMO_PASSWORD, ROLE_KEYS } from 'data/accounts';
import { ROLE_AREAS } from 'data/dashboardNavigation';
import { request } from './api';
import { ServiceError } from './errors';
import { addSupplierRequest } from './mock/mutations';
import { getDb, updateDb } from './mock/db';

export const ROLES = ROLE_KEYS;

/** Demo accounts, shown on the login screen. */
export const DEMO_ACCOUNT = { email: 'demo@soukpro.ma', password: DEMO_PASSWORD, name: 'Yassine Alaoui' };
export const DEMO_ADMIN = { email: 'admin@soukpro.ma', password: 'Admin2026!', name: 'Salma Idrissi' };
export const DEMO_SUPPLIER = { email: 'contact@derb-omar-distribution.demo.soukpro.ma', password: DEMO_PASSWORD, name: 'Mustapha Kabbaj' };

/** Where each role lands after signing in. */
export const homeForRole = (role) => ROLE_AREAS[role]?.to ?? '/';

/** Account status as the app sees it: a supplier account follows its supplier. */
export function accountStatus(db, user) {
  if (user.role !== ROLES.supplier) return user.status;
  const supplier = db.suppliers.find((item) => item.id === user.supplierId);
  return supplier?.status === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE';
}

/** The user as returned to the app: no password, with the supplier status. */
export function publicUser(db, user) {
  const { password, ...rest } = user;
  const supplier = user.supplierId && db.suppliers.find((item) => item.id === user.supplierId);
  return { ...rest, status: accountStatus(db, user), ...(supplier && { supplierStatus: supplier.status }) };
}

/** POST /auth/login → { user, token } */
export function login({ identifier, password }) {
  return request({
    method: 'POST',
    path: '/auth/login',
    body: { identifier, password },
    mock: (db) => {
      const id = identifier.trim().toLowerCase();
      const account = db.users.find(
        (candidate) => candidate.email.toLowerCase() === id || candidate.username?.toLowerCase() === id
      );
      if (!account || account.password !== password) {
        throw new ServiceError('invalid_credentials', 'Email, identifiant ou mot de passe incorrect.');
      }
      const user = publicUser(db, account);
      if (user.status === 'SUSPENDED') {
        throw new ServiceError('account_suspended', 'Ce compte est suspendu. Contactez le support SoukPro.');
      }
      if (user.supplierStatus === 'REJECTED') {
        throw new ServiceError('account_rejected', 'Votre demande d’inscription fournisseur a été refusée.');
      }
      return { user, token: `mock-${Date.now()}` };
    },
  });
}

/** POST /auth/register → { user }. A supplier registration becomes a pending request for the admins. */
export function register({ role, values }) {
  return request({
    method: 'POST',
    path: '/auth/register',
    body: { role, values },
    mock: () => {
      const email = values.email.trim().toLowerCase();
      if (getDb().users.some((account) => account.email.toLowerCase() === email)) {
        throw new ServiceError('email_taken', 'Un compte existe déjà avec cette adresse email.');
      }
      if (role === ROLES.supplier) {
        let created;
        updateDb((db) => {
          const result = addSupplierRequest(
            db,
            {
              name: values.companyName,
              contactName: values.contactName,
              email,
              phone: values.phone,
              address: values.address,
              city: values.city,
              businessCategory: values.businessCategory,
              description: values.description,
            },
            values.password
          );
          created = result.user;
          return result.db;
        });
        return { user: publicUser(getDb(), created) };
      }
      const user = {
        id: `u-m-${Date.now().toString(36)}`,
        role: ROLES.merchant,
        email,
        password: values.password,
        name: values.fullName,
        businessName: values.businessName,
        businessType: values.businessCategory,
        city: values.city,
        phone: values.phone,
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
        history: [],
      };
      updateDb((db) => ({ ...db, users: [...db.users, user] }));
      return { user: publicUser(getDb(), user) };
    },
  });
}

/** POST /auth/logout: invalidates the HttpOnly session cookie on the API. */
export function logout() {
  return request({ method: 'POST', path: '/auth/logout', mock: () => null });
}

/** POST /auth/password-reset: always succeeds, so it never reveals which emails exist. */
export function requestPasswordReset(email) {
  return request({ method: 'POST', path: '/auth/password-reset', body: { email }, mock: () => ({ sent: true }) });
}
