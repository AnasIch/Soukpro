import { useEffect, useId, useState } from 'react';
import { cn } from 'utils/cn';
import { controlBase, controlState } from 'components/ui';

const toInput = (value) => (value === null ? '' : String(value));
const toValue = (text) => {
  if (text.trim() === '') return null;
  const value = Number(text.replace(',', '.'));
  return Number.isFinite(value) && value >= 0 ? value : null;
};

/**
 * Minimum / maximum price per unit, in MAD. Applies when a field loses
 * focus or on Enter, so typing "150" does not filter on "1" then "15".
 */
export function PriceRangeFilter({ min, max, onChange }) {
  const id = useId();
  const [draft, setDraft] = useState({ min: toInput(min), max: toInput(max) });

  // Follow outside changes (chip removed, filters cleared).
  useEffect(() => setDraft({ min: toInput(min), max: toInput(max) }), [min, max]);

  const commit = () => {
    const next = { minPrice: toValue(draft.min), maxPrice: toValue(draft.max) };
    if (next.minPrice !== min || next.maxPrice !== max) onChange(next);
  };

  const invalid = toValue(draft.min) !== null && toValue(draft.max) !== null && toValue(draft.min) > toValue(draft.max);

  const field = (key, label, placeholder) => (
    <div className="min-w-0 flex-1">
      <label htmlFor={`${id}-${key}`} className="text-meta text-content-muted">
        {label}
      </label>
      <div className="relative mt-1">
        <input
          id={`${id}-${key}`}
          type="number"
          inputMode="decimal"
          min="0"
          placeholder={placeholder}
          value={draft[key]}
          onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
          onBlur={commit}
          onKeyDown={(event) => event.key === 'Enter' && commit()}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className={cn(controlBase, controlState(invalid), 'h-10 pe-12 ps-3 text-small [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none')}
        />
        <span className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-meta text-content-muted">MAD</span>
      </div>
    </div>
  );

  return (
    <div>
      <div className="flex items-end gap-2">
        {field('min', 'Minimum', '0')}
        <span className="pb-2.5 text-content-muted" aria-hidden="true">
          –
        </span>
        {field('max', 'Maximum', '1 500')}
      </div>
      {invalid && (
        <p id={`${id}-error`} className="mt-2 text-meta text-danger-700">
          Le minimum dépasse le maximum.
        </p>
      )}
    </div>
  );
}
