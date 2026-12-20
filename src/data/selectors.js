// Public catalogue views over the demo data: joins products with their
// category and supplier, derives counts, and applies the visibility rule
// (only approved suppliers and their published products are public).
// Pages read them through hooks/useCatalogue, never from the raw files.
import { isProductPublic, isSupplierPublic } from 'services/rules';
import { CATEGORY_GROUPS, categories as staticCategories, getCategoryGroup, POPULAR_CATEGORY_SLUGS } from './categories';

const sortFr = (a, b) => a.localeCompare(b, 'fr');

// Icons are components, so they are not stored with the data: categories
// from the catalogue keep theirs, new ones take their family's icon.
const iconFor = (category) =>
  staticCategories.find((item) => item.slug === category.slug)?.icon ?? getCategoryGroup(category.groupe)?.icon;

/**
 * Every public view of the catalogue for `db` ({ suppliers, products,
 * categories }). Same names as the former static exports.
 */
export function buildCatalogue({ suppliers, products, categories }) {
  const publicSuppliers = suppliers.filter(isSupplierPublic);
  const supplierById = new Map(suppliers.map((supplier) => [supplier.id, supplier]));
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

  const catalogueProducts = products
    .filter((product) => isProductPublic(product, supplierById.get(product.supplierId)))
    .map((product) => {
      const supplier = supplierById.get(product.supplierId);
      return {
        ...product,
        categoryName: categoryBySlug.get(product.category)?.name ?? '',
        supplier: {
          id: supplier.id,
          name: supplier.name,
          city: supplier.city,
          region: supplier.region,
          verified: supplier.verified,
        },
      };
    });

  const countBy = (key) =>
    catalogueProducts.reduce((counts, product) => {
      counts[product[key]] = (counts[product[key]] ?? 0) + 1;
      return counts;
    }, {});
  const productCountByCategory = countBy('category');
  const productCountBySupplier = countBy('supplierId');

  const categoriesWithCounts = categories.map((category) => {
    const group = getCategoryGroup(category.groupe);
    return {
      ...category,
      icon: iconFor(category),
      productCount: productCountByCategory[category.slug] ?? 0,
      family: group ? { id: group.id, label: group.label, tone: group.tone } : null,
    };
  });

  const categoryFamilies = [...CATEGORY_GROUPS]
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

  const suppliersWithCounts = publicSuppliers.map((supplier) => {
    const supplierProducts = catalogueProducts.filter((product) => product.supplierId === supplier.id);
    return {
      ...supplier,
      productCount: productCountBySupplier[supplier.id] ?? 0,
      categoryNames: [...new Set(supplierProducts.map((product) => product.categoryName))],
    };
  });

  const getCatalogueProduct = (id) => catalogueProducts.find((product) => product.id === id);
  const getSupplierProducts = (id) => catalogueProducts.filter((product) => product.supplierId === id);

  /** Same category first, then same supplier; never the product itself. */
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
    featuredProducts: catalogueProducts.filter((product) => product.featured),
    getCatalogueProduct,
    categoriesWithCounts,
    categoryFamilies,
    popularCategories: POPULAR_CATEGORY_SLUGS.map((slug) => categoriesWithCounts.find((category) => category.slug === slug)).filter(
      Boolean
    ),
    getCategoryWithCount: (slug) => categoriesWithCounts.find((category) => category.slug === slug),
    suppliersWithCounts,
    recommendedSuppliers: suppliersWithCounts.filter((supplier) => supplier.recommended),
    getSupplierWithCount: (id) => suppliersWithCounts.find((supplier) => supplier.id === id),
    getSupplierProducts,
    getRelatedProducts,
    // Option lists for the catalogue filters.
    brands: [...new Set(catalogueProducts.map((product) => product.brand))].sort(sortFr),
    regions: [...new Set(publicSuppliers.map((supplier) => supplier.region))].sort(sortFr),
    cities: [...new Set(publicSuppliers.map((supplier) => supplier.city))].sort(sortFr),
    citiesByRegion: publicSuppliers.reduce((map, supplier) => {
      map[supplier.region] = [...new Set([...(map[supplier.region] ?? []), supplier.city])].sort(sortFr);
      return map;
    }, {}),
  };
}
