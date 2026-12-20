// Read-only views over the mock data: joins products with their category
// and supplier, and derives counts. Components import from here instead of
// combining the raw files themselves.
import { CATEGORY_GROUPS, categories, getCategory, getCategoryGroup, POPULAR_CATEGORY_SLUGS } from './categories';
import { products } from './products';
import { getSupplier, suppliers } from './suppliers';

const enrich = (product) => {
  const supplier = getSupplier(product.supplierId);
  return {
    ...product,
    categoryName: getCategory(product.category)?.name ?? '',
    supplier: {
      id: supplier.id,
      name: supplier.name,
      city: supplier.city,
      region: supplier.region,
      verified: supplier.verified,
    },
  };
};

/** Every product, with `categoryName` and a `supplier` summary. */
export const catalogueProducts = products.map(enrich);

export const featuredProducts = catalogueProducts.filter((product) => product.featured);

export const getCatalogueProduct = (id) => catalogueProducts.find((product) => product.id === id);

const countBy = (key) =>
  catalogueProducts.reduce((counts, product) => {
    counts[product[key]] = (counts[product[key]] ?? 0) + 1;
    return counts;
  }, {});

const productCountByCategory = countBy('category');
const productCountBySupplier = countBy('supplierId');

/** Every category with its `productCount` and a `family` summary (id, label, tone). */
export const categoriesWithCounts = categories.map((category) => {
  const group = getCategoryGroup(category.groupe);
  return {
    ...category,
    productCount: productCountByCategory[category.slug] ?? 0,
    family: group ? { id: group.id, label: group.label, tone: group.tone } : null,
  };
});

/**
 * Families in display order, each with its categories and total product
 * count. Families without categories are left out.
 */
export const categoryFamilies = [...CATEGORY_GROUPS]
  .sort((a, b) => a.order - b.order)
  .map((group) => {
    const members = categoriesWithCounts.filter((category) => category.groupe === group.id);
    return {
      ...group,
      categories: members,
      productCount: members.reduce((sum, category) => sum + category.productCount, 0),
    };
  })
  .filter((family) => family.categories.length > 0);

export const popularCategories = POPULAR_CATEGORY_SLUGS.map((slug) =>
  categoriesWithCounts.find((category) => category.slug === slug)
);

export const getCategoryWithCount = (slug) => categoriesWithCounts.find((category) => category.slug === slug);

export const suppliersWithCounts = suppliers.map((supplier) => {
  const supplierProducts = catalogueProducts.filter((product) => product.supplierId === supplier.id);
  return {
    ...supplier,
    productCount: productCountBySupplier[supplier.id] ?? 0,
    categoryNames: [...new Set(supplierProducts.map((product) => product.categoryName))],
  };
});

export const recommendedSuppliers = suppliersWithCounts.filter((supplier) => supplier.recommended);

export const getSupplierWithCount = (id) => suppliersWithCounts.find((supplier) => supplier.id === id);

export const getSupplierProducts = (id) => catalogueProducts.filter((product) => product.supplierId === id);

/** Same category first, then same supplier; never the product itself. */
export function getRelatedProducts(product, limit = 4) {
  const others = catalogueProducts.filter((candidate) => candidate.id !== product.id);
  const sameCategory = others.filter((candidate) => candidate.category === product.category);
  const sameSupplier = others.filter(
    (candidate) => candidate.supplierId === product.supplierId && candidate.category !== product.category
  );
  return [...sameCategory, ...sameSupplier].slice(0, limit);
}

const sortFr = (a, b) => a.localeCompare(b, 'fr');

// Option lists for the catalogue filters.
export const brands = [...new Set(products.map((product) => product.brand))].sort(sortFr);
export const regions = [...new Set(suppliers.map((supplier) => supplier.region))].sort(sortFr);
export const cities = [...new Set(suppliers.map((supplier) => supplier.city))].sort(sortFr);
export const citiesByRegion = suppliers.reduce((map, supplier) => {
  map[supplier.region] = [...new Set([...(map[supplier.region] ?? []), supplier.city])].sort(sortFr);
  return map;
}, {});
