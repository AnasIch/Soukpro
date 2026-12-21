import { useId, useRef, useState } from 'react';
import { cn } from 'utils/cn';
import { Button } from './Button';
import { SearchIcon, XIcon } from './icons';

/**
 * Search field with clear and submit buttons. Works controlled
 * (`value` + `onChange(value)`) or uncontrolled. `onSearch(value)` runs on
 * submit (Enter or the button).
 */
export function SearchBar({
  value,
  defaultValue = '',
  onChange,
  onSearch,
  placeholder = 'Rechercher des produits, des fournisseurs…',
  label = 'Rechercher',
  submitLabel = 'Rechercher',
  showSubmit = true,
  className,
}) {
  const id = useId();
  const inputRef = useRef(null);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const current = value ?? innerValue;

  const update = (next) => {
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch?.(current.trim());
  };

  const clear = () => {
    update('');
    inputRef.current?.focus();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        'flex w-full items-center gap-2 rounded-control border border-line-strong bg-surface-raised pe-1.5 ps-3.5 shadow-control',
        'transition-colors duration-fast ease-standard hover:border-content-muted',
        'focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20',
        className
      )}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <SearchIcon className="h-5 w-5 shrink-0 text-content-muted" />
      <input
        ref={inputRef}
        id={id}
        type="search"
        value={current}
        onChange={(event) => update(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-11 min-w-0 flex-1 bg-transparent text-body text-content placeholder:text-content-muted focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
      />
      {current && (
        <button
          type="button"
          onClick={clear}
          aria-label="Effacer la recherche"
          className="focus-ring shrink-0 rounded-full p-1.5 text-content-muted transition-colors duration-fast hover:bg-surface-muted hover:text-content"
        >
          <XIcon className="h-4 w-4" />
        </button>
      )}
      {showSubmit && (
        <Button type="submit" size="sm">
          {submitLabel}
        </Button>
      )}
    </form>
  );
}
