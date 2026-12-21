import { useEffect, useRef, useState } from 'react';
import { SearchBar } from 'components/ui';

const DEBOUNCE_MS = 250;

/**
 * Search field that filters as you type (debounced) and on Enter. Follows
 * the URL when the query changes elsewhere (navbar search, chip removed).
 */
export function CatalogueSearch({ value, onSearch, placeholder }) {
  const [draft, setDraft] = useState(value);
  const committed = useRef(value);

  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value;
      setDraft(value);
    }
  }, [value]);

  useEffect(() => {
    const next = draft.trim();
    if (next === committed.current) return undefined;
    const timer = setTimeout(() => {
      committed.current = next;
      onSearch(next);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [draft, onSearch]);

  const submit = (query) => {
    committed.current = query;
    onSearch(query);
  };

  return (
    <SearchBar
      value={draft}
      onChange={setDraft}
      onSearch={submit}
      label="Rechercher dans le catalogue"
      placeholder={placeholder}
    />
  );
}
