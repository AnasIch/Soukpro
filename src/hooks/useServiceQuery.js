import { useCallback, useEffect, useRef, useState } from 'react';
import { subscribeToChanges } from 'services/api';

/**
 * Loads data from a service and keeps it fresh: it refetches when the
 * data changes anywhere in the app (another page approves a supplier, the
 * dashboard updates) or when `deps` change.
 *
 * Returns { data, loading, error, reload }. `loading` is true only until
 * the first answer: later refreshes keep showing the current data, and
 * `error` is only set when there is no data to show.
 *
 *   const { data, loading, error, reload } = useServiceQuery(listSuppliers);
 */
export function useServiceQuery(fetcher, deps = []) {
  const [state, setState] = useState({ data: undefined, loading: true, error: null });
  const [version, setVersion] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => subscribeToChanges(() => setVersion((n) => n + 1)), []);

  useEffect(() => {
    let active = true;
    fetcherRef.current().then(
      (data) => active && setState({ data, loading: false, error: null }),
      // A failed background refresh keeps the data on screen; the error
      // state is for the first load only.
      (error) => active && setState((current) => (current.data === undefined ? { data: undefined, loading: false, error } : current))
    );
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...deps]);

  const reload = useCallback(() => {
    setState((current) => (current.data === undefined ? { ...current, loading: true, error: null } : current));
    setVersion((n) => n + 1);
  }, []);

  return { ...state, reload };
}
