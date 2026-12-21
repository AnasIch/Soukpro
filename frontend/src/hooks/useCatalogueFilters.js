import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EMPTY_FILTERS, parseFilters, toSearchParams } from 'utils/catalogue';

/**
 * Catalogue filters stored in the URL query string.
 *   filters            parsed filter object (see utils/catalogue.js)
 *   setFilters(patch)  merges a patch and goes back to page 1
 *   setPage(page)      changes page (adds a history entry)
 *   clearFilters()     removes every filter and the search, keeps the sort
 */
export function useCatalogueFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(params), [params]);

  const setFilters = useCallback(
    (patch) => setParams(toSearchParams({ ...filters, ...patch, page: 1 }), { replace: true }),
    [filters, setParams]
  );

  const setPage = useCallback(
    (page) => setParams(toSearchParams({ ...filters, page })),
    [filters, setParams]
  );

  const clearFilters = useCallback(
    () => setParams(toSearchParams({ ...EMPTY_FILTERS, sort: filters.sort }), { replace: true }),
    [filters.sort, setParams]
  );

  return { filters, setFilters, setPage, clearFilters };
}
