import { useCallback, useEffect, useState } from 'react';
import { fetchCategoryFamilies } from 'services/catalogueService';

/**
 * Category families from the catalogue service.
 * Returns { status: 'loading' | 'success' | 'error', families, error, retry }.
 */
export function useCategoryFamilies() {
  const [state, setState] = useState({ status: 'loading', families: [], error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState((current) => (current.status === 'loading' ? current : { status: 'loading', families: [], error: null }));
    fetchCategoryFamilies().then(
      (families) => active && setState({ status: 'success', families, error: null }),
      (error) => active && setState({ status: 'error', families: [], error })
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
