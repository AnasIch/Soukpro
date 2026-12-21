// Public catalogue: only approved suppliers and their published products
// (see services/rules). The public pages were built on synchronous data,
// so besides the async calls this service offers a snapshot that the
// useCatalogue hook keeps in sync with the demo store.
import { buildCatalogue } from 'data/selectors';
import { request, subscribeToChanges } from './api';
import { getDb } from './mock/db';

let cache = { suppliers: null, products: null, categories: null, catalogue: null };

/** Public catalogue views for the current data, rebuilt only when it changes. */
export function getCatalogue() {
  const { suppliers, products, categories } = getDb();
  if (cache.suppliers !== suppliers || cache.products !== products || cache.categories !== categories) {
    cache = { suppliers, products, categories, catalogue: buildCatalogue({ suppliers, products, categories }) };
  }
  return cache.catalogue;
}

export const subscribeCatalogue = subscribeToChanges;

/** GET /categories?grouped=true → families with their categories and counts. */
export function fetchCategoryFamilies() {
  return request({ path: '/categories?grouped=true', mock: () => getCatalogue().categoryFamilies, copy: false });
}
