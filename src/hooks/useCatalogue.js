import { useSyncExternalStore } from 'react';
import { getCatalogue, subscribeCatalogue } from 'services/catalogueService';

/**
 * The public catalogue views (products, categories, suppliers, filter
 * options; see data/selectors.js). Re-renders when the admin changes the
 * data, e.g. a suspended supplier's products disappear at once.
 */
export function useCatalogue() {
  return useSyncExternalStore(subscribeCatalogue, getCatalogue, getCatalogue);
}
