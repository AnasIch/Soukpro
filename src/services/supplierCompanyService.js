// The signed-in supplier's company: what its public page shows (name,
// description, city and region, address, phone, year founded, response
// time, logo color) and where its registration stands.
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { requireSupplier } from './mock/mutations';
import { canSupplierSell, normalizeName } from './rules';
import { getSessionUser } from './session';
import { CITY_REGIONS } from 'data/auth';
import { LOGO_COLORS, RESPONSE_TIMES } from 'data/supplierProfile';
import { isMoroccanPhone } from 'utils/validation';

function toCompany(db, supplier) {
  const products = db.products.filter((product) => product.supplierId === supplier.id);
  const count = (status) => products.filter((product) => product.status === status).length;
  return {
    ...supplier,
    canSell: canSupplierSell(supplier),
    productCounts: { total: products.length, published: count('PUBLISHED'), pending: count('PENDING'), rejected: count('REJECTED') },
  };
}

/** GET /supplier/company */
export function getMyCompany() {
  return request({
    path: '/supplier/company',
    mock: (db) => toCompany(db, requireSupplier(db, getSessionUser()).supplier),
  });
}

/** PUT /supplier/company { name, description, city, address, phone, since, responseTime, logoColor } → the updated company. */
export function updateMyCompany(values) {
  return request({
    method: 'PUT',
    path: '/supplier/company',
    body: values,
    mock: () => {
      let result;
      updateDb((db) => {
        const { account, supplier } = requireSupplier(db, getSessionUser());
        const name = String(values.name ?? '').trim().replace(/\s+/g, ' ');
        const description = String(values.description ?? '').trim();
        const city = String(values.city ?? '').trim();
        const address = String(values.address ?? '').trim();
        const phone = String(values.phone ?? '').trim();
        if (name.length < 2 || name.length > 80) throw new ServiceError('validation', 'Le nom doit faire entre 2 et 80 caractères.');
        if (db.suppliers.some((item) => item.id !== supplier.id && normalizeName(item.name) === normalizeName(name))) {
          throw new ServiceError('duplicate_name', 'Un autre fournisseur porte déjà ce nom.');
        }
        if (description.length > 600) throw new ServiceError('validation', 'La présentation ne doit pas dépasser 600 caractères.');
        // A city of the list, or the one already saved (older data).
        if (!city || !(city in CITY_REGIONS || city === supplier.city)) throw new ServiceError('validation', 'Choisissez une ville.');
        if (!phone || !isMoroccanPhone(phone)) throw new ServiceError('validation', 'Saisissez un numéro marocain valide (ex. 05 22 00 00 00).');
        const since = values.since === '' || values.since === undefined ? supplier.since ?? new Date().getFullYear() : Number(values.since);
        if (!Number.isInteger(since) || since < 1900 || since > new Date().getFullYear()) {
          throw new ServiceError('validation', `L’année doit être comprise entre 1900 et ${new Date().getFullYear()}.`);
        }
        const responseTime = values.responseTime ?? supplier.responseTime;
        if (!RESPONSE_TIMES.includes(responseTime)) throw new ServiceError('validation', 'Choisissez un temps de réponse.');
        // A color the logo does not know falls back to blue, as SupplierLogo shows it.
        const logoColor = values.logoColor ?? (LOGO_COLORS.some((color) => color.value === supplier.logoColor) ? supplier.logoColor : 'primary');
        if (!LOGO_COLORS.some((color) => color.value === logoColor)) throw new ServiceError('validation', 'Choisissez une couleur.');
        // The address of the public page (/fournisseurs/:id) does not change.
        const updated = {
          ...supplier,
          name,
          description,
          city,
          region: CITY_REGIONS[city] ?? supplier.region,
          address,
          phone,
          since,
          responseTime,
          logoColor,
        };
        const next = {
          ...db,
          suppliers: db.suppliers.map((item) => (item.id === supplier.id ? updated : item)),
          users: db.users.map((user) => (user.id === account.id ? { ...user, businessName: name } : user)),
        };
        result = toCompany(next, updated);
        return next;
      });
      return result;
    },
  });
}
