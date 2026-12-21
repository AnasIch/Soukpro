// Catalogue filtering, sorting and URL (de)serialization. Pure functions:
// filter state lives in the URL query string so results can be shared and
// the browser's back button works.
import { DEFAULT_SORT, SORT_OPTIONS } from 'data/catalogue';

const SORTS = SORT_OPTIONS.map((option) => option.value);

// URL parameter name for each filter.
const PARAMS = {
  q: 'q',
  categories: 'cat',
  suppliers: 'sup',
  brands: 'brand',
  stock: 'stock',
  cities: 'city',
  region: 'region',
  minPrice: 'min',
  maxPrice: 'max',
  maxMoq: 'moq',
  minRating: 'rating',
  verified: 'verified',
  sort: 'sort',
  page: 'page',
};

const LIST_KEYS = ['categories', 'suppliers', 'brands', 'stock', 'cities'];
const NUMBER_KEYS = ['minPrice', 'maxPrice', 'maxMoq', 'minRating'];

export const EMPTY_FILTERS = {
  q: '',
  categories: [],
  suppliers: [],
  brands: [],
  stock: [],
  cities: [],
  region: '',
  minPrice: null,
  maxPrice: null,
  maxMoq: null,
  minRating: null,
  verified: false,
  sort: DEFAULT_SORT,
  page: 1,
};

const toNumber = (raw) => {
  if (raw === null || raw === '') return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : null;
};

/** URLSearchParams → filter object (invalid values fall back to defaults). */
export function parseFilters(params) {
  const filters = { ...EMPTY_FILTERS };
  filters.q = (params.get(PARAMS.q) ?? '').trim();
  LIST_KEYS.forEach((key) => {
    const raw = params.get(PARAMS[key]);
    filters[key] = raw ? raw.split(',').filter(Boolean) : [];
  });
  NUMBER_KEYS.forEach((key) => {
    filters[key] = toNumber(params.get(PARAMS[key]));
  });
  filters.region = params.get(PARAMS.region) ?? '';
  filters.verified = params.get(PARAMS.verified) === '1';
  const sort = params.get(PARAMS.sort);
  filters.sort = SORTS.includes(sort) ? sort : DEFAULT_SORT;
  filters.page = Math.max(1, Number.parseInt(params.get(PARAMS.page), 10) || 1);
  return filters;
}

/** Filter object → URLSearchParams, leaving out default values. */
export function toSearchParams(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set(PARAMS.q, filters.q);
  LIST_KEYS.forEach((key) => {
    if (filters[key]?.length) params.set(PARAMS[key], filters[key].join(','));
  });
  if (filters.region) params.set(PARAMS.region, filters.region);
  NUMBER_KEYS.forEach((key) => {
    if (filters[key] !== null && filters[key] !== undefined) params.set(PARAMS[key], String(filters[key]));
  });
  if (filters.verified) params.set(PARAMS.verified, '1');
  if (filters.sort && filters.sort !== DEFAULT_SORT) params.set(PARAMS.sort, filters.sort);
  if (filters.page > 1) params.set(PARAMS.page, String(filters.page));
  return params;
}

/** Lowercase, accents removed: "Thé" matches "the". */
export const normalizeText = (text) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const searchableText = (product) =>
  normalizeText(
    [product.name, product.brand, product.categoryName, product.supplier.name, product.supplier.city].join(' ')
  );

// One predicate per filter group, so facet counts can skip their own group.
const predicates = {
  q: (product, { q }) => {
    if (!q) return true;
    const text = searchableText(product);
    return normalizeText(q)
      .split(/\s+/)
      .filter(Boolean)
      .every((term) => text.includes(term));
  },
  categories: (product, { categories }) => !categories.length || categories.includes(product.category),
  suppliers: (product, { suppliers }) => !suppliers.length || suppliers.includes(product.supplierId),
  brands: (product, { brands }) => !brands.length || brands.includes(product.brand),
  stock: (product, { stock }) => !stock.length || stock.includes(product.stock),
  region: (product, { region }) => !region || product.supplier.region === region,
  cities: (product, { cities }) => !cities.length || cities.includes(product.supplier.city),
  price: (product, { minPrice, maxPrice }) =>
    (minPrice === null || product.price >= minPrice) && (maxPrice === null || product.price <= maxPrice),
  maxMoq: (product, { maxMoq }) => maxMoq === null || product.minQuantity <= maxMoq,
  minRating: (product, { minRating }) => minRating === null || product.rating >= minRating,
  verified: (product, { verified }) => !verified || product.supplier.verified,
};

/** Products matching every filter, except the groups named in `except`. */
export function filterProducts(products, filters, except = []) {
  const active = Object.entries(predicates).filter(([group]) => !except.includes(group));
  return products.filter((product) => active.every(([, matches]) => matches(product, filters)));
}

const comparators = {
  popularity: (a, b) => b.sales - a.sales,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
};

export function sortProducts(products, sort = DEFAULT_SORT) {
  return [...products].sort(comparators[sort] ?? comparators[DEFAULT_SORT]);
}

/** How many products each option of a list filter would give. */
export function countFacet(products, filters, group, getValue) {
  return filterProducts(products, filters, [group]).reduce((counts, product) => {
    const value = getValue(product);
    counts[value] = (counts[value] ?? 0) + 1;
    return counts;
  }, {});
}

export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  return {
    page: current,
    totalPages,
    items: items.slice((current - 1) * pageSize, current * pageSize),
    start: items.length ? (current - 1) * pageSize + 1 : 0,
    end: Math.min(current * pageSize, items.length),
  };
}

/** Number of active filters (search and sort excluded). */
export function countActiveFilters(filters) {
  return (
    LIST_KEYS.reduce((sum, key) => sum + filters[key].length, 0) +
    (filters.region ? 1 : 0) +
    (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) +
    (filters.maxMoq !== null ? 1 : 0) +
    (filters.minRating !== null ? 1 : 0) +
    (filters.verified ? 1 : 0)
  );
}

/** Adds `value` to a list filter, or removes it when already selected. */
export const toggleValue = (list, value) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
