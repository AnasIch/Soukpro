import { useMemo } from 'react';
import { MOQ_OPTIONS, PAGE_SIZE, RATING_OPTIONS, STOCK_OPTIONS } from 'data/catalogue';
import { useCatalogue } from './useCatalogue';
import { countFacet, filterProducts, paginate, sortProducts } from 'utils/catalogue';

const withCounts = (options, counts) => options.map((option) => ({ ...option, count: counts[option.value] ?? 0 }));

/**
 * Filtered, sorted and paginated products for the catalogue, plus the
 * option lists with how many products each option would give (facets).
 */
export function useCatalogueResults(products, filters) {
  const { brands, categoriesWithCounts, cities, citiesByRegion, regions, suppliersWithCounts } = useCatalogue();
  return useMemo(() => {
    const matching = filterProducts(products, filters);
    const sorted = sortProducts(matching, filters.sort);
    const page = paginate(sorted, filters.page, PAGE_SIZE);

    const facet = (group, getValue) => countFacet(products, filters, group, getValue);
    const countWhere = (group, test) => filterProducts(products, filters, [group]).filter(test).length;

    const cityList = filters.region ? citiesByRegion[filters.region] ?? [] : cities;

    const facets = {
      categories: withCounts(
        categoriesWithCounts.map((category) => ({ value: category.slug, label: category.name })),
        facet('categories', (product) => product.category)
      ),
      suppliers: withCounts(
        suppliersWithCounts
          .map((supplier) => ({ value: supplier.id, label: supplier.name }))
          .sort((a, b) => a.label.localeCompare(b.label, 'fr')),
        facet('suppliers', (product) => product.supplierId)
      ),
      brands: withCounts(
        brands.map((brand) => ({ value: brand, label: brand })),
        facet('brands', (product) => product.brand)
      ),
      stock: withCounts(STOCK_OPTIONS, facet('stock', (product) => product.stock)),
      regions: withCounts(
        regions.map((region) => ({ value: region, label: region })),
        facet('region', (product) => product.supplier.region)
      ),
      cities: withCounts(
        cityList.map((city) => ({ value: city, label: city })),
        facet('cities', (product) => product.supplier.city)
      ),
      moq: MOQ_OPTIONS.map((option) => ({
        ...option,
        count: countWhere('maxMoq', (product) => product.minQuantity <= option.value),
      })),
      rating: RATING_OPTIONS.map((option) => ({
        ...option,
        count: countWhere('minRating', (product) => product.rating >= option.value),
      })),
      verified: countWhere('verified', (product) => product.supplier.verified),
    };

    return { total: matching.length, page, facets };
  }, [products, filters, brands, categoriesWithCounts, cities, citiesByRegion, regions, suppliersWithCounts]);
}
