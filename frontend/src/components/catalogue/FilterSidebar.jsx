import { useCatalogue } from 'hooks/useCatalogue';
import { toggleValue } from 'utils/catalogue';
import { CheckboxList, FilterGroup, RadioList, ToggleOption } from './FilterControls';
import { PriceRangeFilter } from './PriceRangeFilter';

/**
 * Every catalogue filter. All groups write to the same filter object, so
 * they combine (AND between groups, OR inside a group).
 * `hideCategories`: on a category page the category is fixed.
 */
export function FilterSidebar({ filters, facets, onChange, hideCategories = false }) {
  const { citiesByRegion } = useCatalogue();
  const toggle = (key) => (value) => onChange({ [key]: toggleValue(filters[key], value) });

  const changeRegion = (region) => {
    // Keep only the selected cities that belong to the new region.
    const allowed = region ? citiesByRegion[region] ?? [] : null;
    onChange({
      region: region ?? '',
      cities: allowed ? filters.cities.filter((city) => allowed.includes(city)) : filters.cities,
    });
  };

  return (
    <div>
      {!hideCategories && (
        <FilterGroup title="Catégories" activeCount={filters.categories.length}>
          <CheckboxList name="categories" options={facets.categories} selected={filters.categories} onToggle={toggle('categories')} visible={10} />
        </FilterGroup>
      )}

      <FilterGroup title="Prix unitaire (HT)" activeCount={filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0}>
        <PriceRangeFilter min={filters.minPrice} max={filters.maxPrice} onChange={onChange} />
      </FilterGroup>

      <FilterGroup title="Disponibilité" activeCount={filters.stock.length}>
        <CheckboxList name="stock" options={facets.stock} selected={filters.stock} onToggle={toggle('stock')} />
      </FilterGroup>

      <FilterGroup title="Fournisseur" activeCount={filters.suppliers.length + (filters.verified ? 1 : 0)}>
        <div className="mb-3 border-b border-line pb-3">
          <ToggleOption
            label="Vérifiés uniquement"
            count={facets.verified}
            checked={filters.verified}
            onChange={(verified) => onChange({ verified })}
          />
        </div>
        <CheckboxList name="suppliers" options={facets.suppliers} selected={filters.suppliers} onToggle={toggle('suppliers')} />
      </FilterGroup>

      <FilterGroup title="Commande minimum" activeCount={filters.maxMoq !== null ? 1 : 0}>
        <RadioList
          name="moq"
          allLabel="Toutes les quantités"
          options={facets.moq}
          value={filters.maxMoq}
          onChange={(maxMoq) => onChange({ maxMoq })}
        />
      </FilterGroup>

      <FilterGroup title="Localisation du fournisseur" activeCount={(filters.region ? 1 : 0) + filters.cities.length} defaultOpen={false}>
        <p className="mb-1 text-meta text-content-muted">Région</p>
        <RadioList
          name="region"
          allLabel="Toutes les régions"
          options={facets.regions}
          value={filters.region || null}
          onChange={changeRegion}
        />
        <p className="mb-1 mt-4 text-meta text-content-muted">Ville</p>
        <CheckboxList name="cities" options={facets.cities} selected={filters.cities} onToggle={toggle('cities')} />
      </FilterGroup>

      <FilterGroup title="Marque" activeCount={filters.brands.length} defaultOpen={false}>
        <CheckboxList name="brands" options={facets.brands} selected={filters.brands} onToggle={toggle('brands')} />
      </FilterGroup>

      <FilterGroup title="Note des acheteurs" activeCount={filters.minRating !== null ? 1 : 0} defaultOpen={false}>
        <RadioList
          name="rating"
          allLabel="Toutes les notes"
          options={facets.rating}
          value={filters.minRating}
          onChange={(minRating) => onChange({ minRating })}
        />
      </FilterGroup>
    </div>
  );
}
