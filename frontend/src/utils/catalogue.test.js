import { getCatalogue } from 'services/catalogueService';
import {
  EMPTY_FILTERS,
  countActiveFilters,
  countFacet,
  filterProducts,
  paginate,
  parseFilters,
  sortProducts,
  toSearchParams,
} from './catalogue';

const { catalogueProducts } = getCatalogue();

const filter = (patch) => filterProducts(catalogueProducts, { ...EMPTY_FILTERS, ...patch });
const ids = (products) => products.map((product) => product.id);

describe('URL parameters', () => {
  test('round-trip every filter, leaving defaults out', () => {
    const filters = {
      ...EMPTY_FILTERS,
      q: 'thé',
      categories: ['telephonie-accessoires', 'maison-deco'],
      suppliers: ['oasis-mobile'],
      brands: ['Oasis'],
      stock: ['in_stock', 'low'],
      cities: ['Casablanca'],
      region: 'Casablanca-Settat',
      minPrice: 20,
      maxPrice: 200,
      maxMoq: 10,
      minRating: 4,
      verified: true,
      sort: 'price-asc',
      page: 2,
    };
    expect(parseFilters(toSearchParams(filters))).toEqual(filters);
    expect(toSearchParams(EMPTY_FILTERS).toString()).toBe('');
  });

  test('ignore invalid values', () => {
    const filters = parseFilters(new URLSearchParams('min=abc&max=-5&sort=random&page=0&rating='));
    expect(filters).toMatchObject({ minPrice: null, maxPrice: null, sort: 'popularity', page: 1, minRating: null });
  });
});

describe('filterProducts', () => {
  test('search ignores accents and case, and needs every word', () => {
    expect(ids(filter({ q: 'CLAVIER SANS' }))).toEqual(['clavier-sans-fil-blanc']);
    expect(filter({ q: 'veste' }).every((p) => /veste/i.test(p.name))).toBe(true);
    expect(filter({ q: 'casablanca' }).every((p) => p.supplier.city === 'Casablanca')).toBe(true);
    expect(filter({ q: 'introuvablexyz' })).toHaveLength(0);
  });

  test('each filter group', () => {
    expect(filter({ categories: ['telephonie-accessoires'] }).every((p) => p.category === 'telephonie-accessoires')).toBe(true);
    expect(filter({ suppliers: ['techworld'] }).every((p) => p.supplierId === 'techworld')).toBe(true);
    expect(filter({ brands: ['ModePro'] })).toHaveLength(4);
    expect(filter({ stock: ['out'] }).every((p) => p.stock === 'out')).toBe(true);
    expect(filter({ minPrice: 100, maxPrice: 200 }).every((p) => p.price >= 100 && p.price <= 200)).toBe(true);
    expect(filter({ maxMoq: 5 }).every((p) => p.minQuantity <= 5)).toBe(true);
    expect(filter({ region: 'Souss-Massa' }).every((p) => ['Agadir'].includes(p.supplier.city))).toBe(true);
    expect(filter({ cities: ['Fès', 'Meknès'] }).every((p) => ['Fès', 'Meknès'].includes(p.supplier.city))).toBe(true);
    expect(filter({ verified: true }).every((p) => p.supplier.verified)).toBe(true);
    expect(filter({ minRating: 4.8 }).every((p) => p.rating >= 4.8)).toBe(true);
  });

  test('values inside a group are OR, groups are AND', () => {
    const either = filter({ categories: ['telephonie-accessoires', 'maison-deco'] });
    expect(either.length).toBe(filter({ categories: ['telephonie-accessoires'] }).length + filter({ categories: ['maison-deco'] }).length);

    const combined = filter({ categories: ['telephonie-accessoires'], stock: ['in_stock'], maxPrice: 900, verified: true });
    expect(ids(combined)).toEqual(['coque-carbone-lot-20', 'ecouteurs-sans-fil-lot-10']);
  });

  test('facet counts ignore their own group', () => {
    const filters = { ...EMPTY_FILTERS, categories: ['telephonie-accessoires'], verified: true };
    const counts = countFacet(catalogueProducts, filters, 'categories', (p) => p.category);
    expect(counts['maison-deco']).toBe(filter({ categories: ['maison-deco'], verified: true }).length);
  });
});

test('sorting', () => {
  const prices = sortProducts(catalogueProducts, 'price-asc').map((p) => p.price);
  expect(prices).toEqual([...prices].sort((a, b) => a - b));
  expect(sortProducts(catalogueProducts, 'price-desc')[0].price).toBe(Math.max(...prices));
  expect(sortProducts(catalogueProducts, 'newest')[0].id).toBe('chargeur-secteur-lot-20');
  expect(sortProducts(catalogueProducts, 'popularity')[0].id).toBe('ecouteurs-sans-fil-lot-10');
});

test('paginate clamps the page and reports the range', () => {
  const items = Array.from({ length: 30 }, (_, i) => i);
  expect(paginate(items, 3, 12)).toMatchObject({ page: 3, totalPages: 3, start: 25, end: 30, items: items.slice(24) });
  expect(paginate(items, 9, 12).page).toBe(3);
  expect(paginate([], 1, 12)).toMatchObject({ page: 1, totalPages: 1, start: 0, end: 0 });
});

test('countActiveFilters counts values, not the search or sort', () => {
  expect(countActiveFilters({ ...EMPTY_FILTERS, q: 'x', sort: 'newest' })).toBe(0);
  expect(countActiveFilters({ ...EMPTY_FILTERS, categories: ['a', 'b'], minPrice: 5, maxPrice: 9, verified: true })).toBe(4);
});
