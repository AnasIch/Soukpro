import { useMemo, useState } from 'react';
import { ToggleOption } from 'components/catalogue/FilterControls';
import { PageHeader } from 'components/layout/PageHeader';
import { Stagger, StaggerItem } from 'components/motion';
import { SupplierCard } from 'components/supplier/SupplierCard';
import { Button, EmptyState, SearchBar, SearchIcon, Select } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { normalizeText } from 'utils/catalogue';
import { formatNumber } from 'utils/format';

const EMPTY = { q: '', region: '', category: '', verified: false };

const SORTS = {
  rating: (a, b) => b.rating - a.rating,
  products: (a, b) => b.productCount - a.productCount,
  name: (a, b) => a.name.localeCompare(b.name, 'fr'),
};

export default function SuppliersPage() {
  const { categoriesWithCounts, regions, suppliersWithCounts } = useCatalogue();
  const [filters, setFilters] = useState(EMPTY);
  const [sort, setSort] = useState('rating');
  const update = (patch) => setFilters((current) => ({ ...current, ...patch }));

  const results = useMemo(() => {
    const terms = normalizeText(filters.q).split(/\s+/).filter(Boolean);
    const categoryName = categoriesWithCounts.find((category) => category.slug === filters.category)?.name;
    return suppliersWithCounts
      .filter((supplier) => {
        const text = normalizeText(`${supplier.name} ${supplier.city} ${supplier.categoryNames.join(' ')}`);
        return (
          terms.every((term) => text.includes(term)) &&
          (!filters.region || supplier.region === filters.region) &&
          (!categoryName || supplier.categoryNames.includes(categoryName)) &&
          (!filters.verified || supplier.verified)
        );
      })
      .sort(SORTS[sort]);
  }, [filters, sort, categoriesWithCounts, suppliersWithCounts]);

  const filtered = JSON.stringify(filters) !== JSON.stringify(EMPTY);

  return (
    <>
      <title>Fournisseurs grossistes · SoukPro</title>
      <PageHeader
        breadcrumbs={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Fournisseurs' }]}
        title="Annuaire des fournisseurs"
        description="Grossistes, fabricants et distributeurs de tout le Maroc. Les fournisseurs vérifiés ont fourni leurs documents légaux."
        aside={
          <SearchBar
            value={filters.q}
            onChange={(q) => update({ q })}
            showSubmit={false}
            label="Rechercher un fournisseur"
            placeholder="Nom, ville, catégorie…"
          />
        }
      />

      <div className="container-page py-8 lg:py-10">
        <div className="flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:items-end">
            <Select
              label="Région"
              value={filters.region}
              onChange={(event) => update({ region: event.target.value })}
              options={[{ value: '', label: 'Toutes les régions' }, ...regions.map((region) => ({ value: region, label: region }))]}
              className="lg:w-60"
            />
            <Select
              label="Catégorie"
              value={filters.category}
              onChange={(event) => update({ category: event.target.value })}
              options={[
                { value: '', label: 'Toutes les catégories' },
                ...categoriesWithCounts.map((category) => ({ value: category.slug, label: category.name })),
              ]}
              className="lg:w-60"
            />
            <div className="flex h-11 items-center sm:col-span-2 lg:ms-2">
              <ToggleOption label="Vérifiés uniquement" checked={filters.verified} onChange={(verified) => update({ verified })} />
            </div>
          </div>
          <Select
            label="Trier par"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            options={[
              { value: 'rating', label: 'Meilleure note' },
              { value: 'products', label: 'Nombre de produits' },
              { value: 'name', label: 'Nom (A–Z)' },
            ]}
            className="sm:w-56"
          />
        </div>

        <p className="mt-5 text-label text-content" aria-live="polite">
          {formatNumber(results.length)} fournisseur{results.length > 1 ? 's' : ''}
        </p>

        {results.length ? (
          <Stagger key={`${JSON.stringify(filters)}-${sort}`} as="ul" className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
            {results.map((supplier) => (
              <StaggerItem as="li" key={supplier.id}>
                <SupplierCard supplier={supplier} headingLevel="h2" />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="mt-4 rounded-card border border-dashed border-line-strong bg-surface-raised">
            <EmptyState
              titleAs="h2"
              icon={<SearchIcon className="h-6 w-6" />}
              title="Aucun fournisseur trouvé"
              description="Essayez une autre ville, une autre région ou retirez des filtres."
              action={filtered && <Button onClick={() => setFilters(EMPTY)}>Effacer les filtres</Button>}
            />
          </div>
        )}
      </div>
    </>
  );
}
