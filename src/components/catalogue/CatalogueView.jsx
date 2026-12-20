import { useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PageHeader } from 'components/layout/PageHeader';
import { Reveal } from 'components/motion';
import { ProductGrid } from 'components/product/ProductGrid';
import { Button, EmptyState, Modal, Pagination, SearchIcon, Select, SlidersIcon } from 'components/ui';
import { SORT_OPTIONS } from 'data/catalogue';
import { useCatalogueFilters } from 'hooks/useCatalogueFilters';
import { useCatalogueResults } from 'hooks/useCatalogueResults';
import { countActiveFilters } from 'utils/catalogue';
import { formatNumber } from 'utils/format';
import { ActiveFilterChips, getFilterChips } from './ActiveFilterChips';
import { CatalogueSearch } from './CatalogueSearch';
import { FilterSidebar } from './FilterSidebar';

const plural = (count, word) => `${formatNumber(count)} ${word}${count > 1 ? 's' : ''}`;

/**
 * Searchable, filterable product listing: header with search, filter
 * sidebar (bottom sheet below `lg`), toolbar with count / chips / sort,
 * grid and pagination. Used by /catalogue and /categories/:slug; a
 * category page passes its products and `hideCategories`.
 */
export function CatalogueView({ products, breadcrumbs, title, description, hideCategories = false, searchPlaceholder }) {
  const { filters: urlFilters, setFilters, setPage, clearFilters } = useCatalogueFilters();
  const filters = useMemo(
    () => (hideCategories ? { ...urlFilters, categories: [] } : urlFilters),
    [urlFilters, hideCategories]
  );
  const { total, page, facets } = useCatalogueResults(products, filters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const resultsRef = useRef(null);
  const { search } = useLocation();

  const chips = getFilterChips(filters, { hideCategories });
  const activeCount = countActiveFilters(filters);

  const goToPage = (target) => {
    setPage(target);
    resultsRef.current?.scrollIntoView({ block: 'start' });
  };

  const sidebar = (
    <FilterSidebar filters={filters} facets={facets} onChange={setFilters} hideCategories={hideCategories} />
  );

  return (
    <>
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={title}
        description={description}
        aside={
          <CatalogueSearch
            value={filters.q}
            onSearch={(q) => setFilters({ q })}
            placeholder={searchPlaceholder ?? 'Produit, marque, fournisseur, ville…'}
          />
        }
      />

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:py-10 xl:gap-10">
        <Reveal as="aside" trigger="mount" preset="slideLeft" aria-label="Filtres" className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pe-2">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="flex items-center gap-2 text-label text-content">
                <SlidersIcon className="h-4 w-4 text-content-muted" />
                Filtres
              </h2>
              {(activeCount > 0 || filters.q) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="focus-ring rounded-sm text-small font-medium text-primary-700 hover:text-primary-800"
                >
                  Réinitialiser
                </button>
              )}
            </div>
            {sidebar}
          </div>
        </Reveal>

        <section aria-labelledby="results-title" ref={resultsRef} className="min-w-0 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="results-title" className="text-label text-content" aria-live="polite">
                {plural(total, 'produit')}
              </h2>
              {total > 0 && (
                <p className="text-meta text-content-muted">
                  Affichage {formatNumber(page.start)}–{formatNumber(page.end)} · prix HT par unité de vente
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => setFiltersOpen(true)}
                leftIcon={<SlidersIcon className="h-4 w-4" />}
                className="lg:hidden"
              >
                Filtres{activeCount > 0 && ` (${activeCount})`}
              </Button>
              <label htmlFor="catalogue-sort" className="hidden text-small text-content-muted sm:block">
                Trier par
              </label>
              <Select
                id="catalogue-sort"
                aria-label="Trier par"
                options={SORT_OPTIONS}
                value={filters.sort}
                onChange={(event) => setFilters({ sort: event.target.value })}
                selectClassName="text-small"
                className="w-44"
              />
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mt-4">
              <ActiveFilterChips chips={chips} onRemove={setFilters} onClear={clearFilters} />
            </div>
          )}

          {total === 0 ? (
            <Reveal preset="fadeUpSmall" trigger="mount" className="mt-6 rounded-card border border-dashed border-line-strong bg-surface-raised">
              <EmptyState
                icon={<SearchIcon className="h-6 w-6" />}
                title="Aucun produit ne correspond à votre recherche"
                description="Essayez un autre mot-clé, élargissez la fourchette de prix ou retirez quelques filtres."
                action={<Button onClick={clearFilters}>Effacer les filtres</Button>}
              />
            </Reveal>
          ) : (
            <ProductGrid products={page.items} layout="catalogue" trigger="mount" animationKey={search} className="mt-6" />
          )}

          <Pagination page={page.page} totalPages={page.totalPages} onPageChange={goToPage} className="mt-10 flex justify-center" />
        </section>
      </div>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filtres"
        description={plural(total, 'produit')}
        footer={
          <>
            <Button variant="outline" onClick={clearFilters} disabled={!activeCount && !filters.q}>
              Tout effacer
            </Button>
            <Button onClick={() => setFiltersOpen(false)}>Voir {plural(total, 'produit')}</Button>
          </>
        }
      >
        <div className="-mt-4">{sidebar}</div>
      </Modal>
    </>
  );
}
