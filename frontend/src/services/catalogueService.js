// Public catalogue: only approved suppliers and their published products
// (see services/rules).
// - In mock mode: synchronous snapshot over services/mock/db.
// - In real API mode (REACT_APP_API_URL set): fetched from GET /api/catalogue,
//   hydrated with category icons and helper methods, and refreshed whenever any
//   API mutation runs (e.g. an admin approves a product or suspends a supplier).
import { categories as staticCategories, getCategoryGroup } from 'data/categories';
import { buildCatalogue } from 'data/selectors';
import { request, subscribeToChanges, USE_MOCK } from './api';
import { getDb } from './mock/db';

const iconFor = (category) =>
  staticCategories.find((item) => item.slug === category.slug)?.icon ?? getCategoryGroup(category.groupe)?.icon;

function hydrateCategory(category) {
  return { ...category, icon: iconFor(category) };
}

function hydrateFamilies(families = []) {
  return families.map((family) => ({
    ...family,
    icon: getCategoryGroup(family.id)?.icon,
    categories: (family.categories ?? []).map(hydrateCategory),
  }));
}

function hydrateCatalogue(data) {
  const catalogueProducts = data?.catalogueProducts ?? [];
  const categoriesWithCounts = (data?.categoriesWithCounts ?? []).map(hydrateCategory);
  const categoryFamilies = hydrateFamilies(data?.categoryFamilies ?? []);
  const popularCategories = (data?.popularCategories ?? []).map(hydrateCategory);
  const suppliersWithCounts = data?.suppliersWithCounts ?? [];

  const getCatalogueProduct = (id) => catalogueProducts.find((product) => product.id === id);
  const getSupplierProducts = (id) => catalogueProducts.filter((product) => product.supplierId === id);
  const getRelatedProducts = (product, limit = 4) => {
    const others = catalogueProducts.filter((candidate) => candidate.id !== product.id);
    const sameCategory = others.filter((candidate) => candidate.category === product.category);
    const sameSupplier = others.filter(
      (candidate) => candidate.supplierId === product.supplierId && candidate.category !== product.category
    );
    return [...sameCategory, ...sameSupplier].slice(0, limit);
  };

  return {
    catalogueProducts,
    featuredProducts: data?.featuredProducts ?? catalogueProducts.filter((product) => product.featured),
    getCatalogueProduct,
    categoriesWithCounts,
    categoryFamilies,
    popularCategories,
    getCategoryWithCount: (slug) => categoriesWithCounts.find((category) => category.slug === slug),
    suppliersWithCounts,
    recommendedSuppliers: data?.recommendedSuppliers ?? suppliersWithCounts.filter((supplier) => supplier.recommended),
    getSupplierWithCount: (id) => suppliersWithCounts.find((supplier) => supplier.id === id),
    getSupplierProducts,
    getRelatedProducts,
    brands: data?.brands ?? [],
    regions: data?.regions ?? [],
    cities: data?.cities ?? [],
    citiesByRegion: data?.citiesByRegion ?? {},
  };
}

// ── Mock store cache ───────────────────────────────────────────────────────
let mockCache = { suppliers: null, products: null, categories: null, catalogue: null };

// ── Real API cache ─────────────────────────────────────────────────────────
let remoteCatalogue = hydrateCatalogue({});
let remoteLoaded = false;
let remoteStale = true;
let remoteInFlight = null;
const remoteListeners = new Set();

const notifyRemoteListeners = () => remoteListeners.forEach((listener) => listener());

function loadRemoteCatalogue() {
  if (remoteInFlight) return remoteInFlight;
  remoteInFlight = request({ path: '/catalogue', copy: false })
    .then((data) => {
      remoteCatalogue = hydrateCatalogue(data);
      remoteLoaded = true;
      remoteStale = false;
      notifyRemoteListeners();
    })
    .catch(() => {
      // Keep the current snapshot if a background refresh fails.
    })
    .finally(() => {
      remoteInFlight = null;
    });
  return remoteInFlight;
}

if (!USE_MOCK) {
  subscribeToChanges(() => {
    remoteStale = true;
    if (remoteListeners.size > 0) loadRemoteCatalogue();
  });
}

/** Public catalogue views for the current data, rebuilt only when it changes. */
export function getCatalogue() {
  if (!USE_MOCK) {
    if (!remoteLoaded && !remoteInFlight) loadRemoteCatalogue();
    return remoteCatalogue;
  }
  const { suppliers, products, categories } = getDb();
  if (mockCache.suppliers !== suppliers || mockCache.products !== products || mockCache.categories !== categories) {
    mockCache = { suppliers, products, categories, catalogue: buildCatalogue({ suppliers, products, categories }) };
  }
  return mockCache.catalogue;
}

export function subscribeCatalogue(listener) {
  if (USE_MOCK) return subscribeToChanges(listener);
  remoteListeners.add(listener);
  if (remoteStale || !remoteLoaded) loadRemoteCatalogue();
  return () => remoteListeners.delete(listener);
}

/** Forces a fresh reload of the public catalogue (real API mode). */
export function refreshCatalogue() {
  if (!USE_MOCK) {
    remoteStale = true;
    return loadRemoteCatalogue();
  }
  return Promise.resolve(getCatalogue());
}

/** GET /categories?grouped=true → families with their categories and counts. */
export async function fetchCategoryFamilies() {
  const families = await request({
    path: '/categories?grouped=true',
    mock: () => getCatalogue().categoryFamilies,
    copy: false,
  });
  return USE_MOCK ? families : hydrateFamilies(families);
}
