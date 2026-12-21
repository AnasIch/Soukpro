// The signed-in supplier's company: what its public page shows (name,
// description, city, address, phone) and where its registration stands.
import { request } from './api';
import { ServiceError } from './errors';
import { updateDb } from './mock/db';
import { requireSupplier } from './mock/mutations';
import { canSupplierSell, normalizeName } from './rules';
import { getSessionUser } from './session';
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

/** PUT /supplier/company { name, description, city, address, phone } → the updated company. */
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
        if (!city) throw new ServiceError('validation', 'Choisissez une ville.');
        if (!phone || !isMoroccanPhone(phone)) throw new ServiceError('validation', 'Saisissez un numéro marocain valide (ex. 05 22 00 00 00).');
        // The address of the public page (/fournisseurs/:id) does not change.
        const updated = { ...supplier, name, description, city, address, phone };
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
