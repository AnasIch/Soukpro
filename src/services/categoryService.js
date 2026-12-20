// Categories (admin): full CRUD. Names are unique (accents and case
// ignored); a category that still has products cannot be deleted.
import { CATEGORY_GROUPS } from 'data/categories';
import { request } from './api';
import { ServiceError } from './errors';
import { getDb, updateDb } from './mock/db';
import { findOrThrow, nowIso, requireAdmin } from './mock/mutations';
import { canDeleteCategory, isProductPublic, validateCategoryName } from './rules';
import { getSessionUser } from './session';
import { uniqueSlug } from 'utils/slug';

/** Families a category can belong to (the "groupe" field). */
export const CATEGORY_GROUP_OPTIONS = [...CATEGORY_GROUPS]
  .sort((a, b) => a.order - b.order)
  .map((group) => ({ value: group.id, label: group.label }));

function withStats(db, category) {
  const products = db.products.filter((product) => product.category === category.id);
  const supplierById = new Map(db.suppliers.map((supplier) => [supplier.id, supplier]));
  return {
    ...category,
    groupeLabel: CATEGORY_GROUPS.find((group) => group.id === category.groupe)?.label ?? '',
    productCount: products.length,
    publicProductCount: products.filter((product) => isProductPublic(product, supplierById.get(product.supplierId))).length,
  };
}

/** GET /admin/categories → every category with its product counts. */
export function listCategories() {
  return request({
    path: '/admin/categories',
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return db.categories.map((category) => withStats(db, category)).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    },
  });
}

function clean(values, db, ignoreId) {
  const nameError = validateCategoryName(values.name, db.categories, ignoreId);
  if (nameError) throw new ServiceError(nameError.includes('déjà') ? 'duplicate_name' : 'validation', nameError);
  if (!CATEGORY_GROUPS.some((group) => group.id === values.groupe)) {
    throw new ServiceError('validation', 'Choisissez une famille.');
  }
  const description = String(values.description ?? '').trim();
  if (description.length > 300) throw new ServiceError('validation', 'La description ne doit pas dépasser 300 caractères.');
  return {
    name: values.name.trim().replace(/\s+/g, ' '),
    description,
    shortDescription: description.length > 70 ? `${description.slice(0, 69).trimEnd()}…` : description,
    groupe: values.groupe,
  };
}

/** POST /admin/categories { name, description, groupe } */
export function createCategory(values) {
  return request({
    method: 'POST',
    path: '/admin/categories',
    body: values,
    mock: () => {
      let created;
      updateDb((db) => {
        requireAdmin(db, getSessionUser());
        const fields = clean(values, db);
        const id = uniqueSlug(fields.name, db.categories.map((category) => category.id));
        created = { id, slug: id, ...fields, createdAt: nowIso() };
        return { ...db, categories: [...db.categories, created] };
      });
      return withStats(getDb(), created);
    },
  });
}

/** PUT /admin/categories/:id: the slug (URL) stays the same when renamed. */
export function updateCategory(id, values) {
  return request({
    method: 'PUT',
    path: `/admin/categories/${id}`,
    body: values,
    mock: () => {
      let updated;
      updateDb((db) => {
        requireAdmin(db, getSessionUser());
        const current = findOrThrow(db.categories, id, 'Catégorie');
        updated = { ...current, ...clean(values, db, id), updatedAt: nowIso() };
        return { ...db, categories: db.categories.map((category) => (category.id === id ? updated : category)) };
      });
      return withStats(getDb(), updated);
    },
  });
}

/** DELETE /admin/categories/:id: refused while products use it. */
export function deleteCategory(id) {
  return request({
    method: 'DELETE',
    path: `/admin/categories/${id}`,
    mock: () => {
      updateDb((db) => {
        requireAdmin(db, getSessionUser());
        const category = findOrThrow(db.categories, id, 'Catégorie');
        if (!canDeleteCategory(id, db.products)) {
          const count = db.products.filter((product) => product.category === id).length;
          throw new ServiceError(
            'category_has_products',
            `« ${category.name} » contient ${count} produit${count > 1 ? 's' : ''} : impossible de la supprimer.`
          );
        }
        return { ...db, categories: db.categories.filter((item) => item.id !== id) };
      });
    },
  });
}
