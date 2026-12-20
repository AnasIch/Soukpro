import { useId } from 'react';
import { MinusIcon, PlusIcon } from 'components/ui';
import { cn } from 'utils/cn';

const stepButton =
  'focus-ring flex h-11 w-11 shrink-0 items-center justify-center text-content-secondary transition-colors duration-fast hover:bg-surface-muted hover:text-content disabled:pointer-events-none disabled:opacity-40';

/** − [ n ] + with a minimum (the product's minimum order). */
export function QuantityStepper({ value, min = 1, max = 9999, onChange, label = 'Quantité', unit, className }) {
  const id = useId();
  const clamp = (next) => Math.min(max, Math.max(min, Number.isFinite(next) ? Math.round(next) : min));
  return (
    <div className={className}>
      <label htmlFor={id} className="text-label text-content">
        {label}
      </label>
      <div className="mt-1.5 flex items-center gap-3">
        <div className="inline-flex items-center overflow-hidden rounded-control border border-line-strong bg-surface-raised shadow-control">
          <button type="button" className={stepButton} onClick={() => onChange(clamp(value - 1))} disabled={value <= min} aria-label="Diminuer la quantité">
            <MinusIcon className="h-4 w-4" />
          </button>
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={value}
            onChange={(event) => onChange(event.target.value === '' ? min : Number(event.target.value))}
            onBlur={(event) => onChange(clamp(Number(event.target.value)))}
            className={cn(
              'h-11 w-16 border-x border-line bg-transparent text-center text-body font-semibold tabular-nums text-content focus:outline-none',
              '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none'
            )}
          />
          <button type="button" className={stepButton} onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label="Augmenter la quantité">
            <PlusIcon className="h-4 w-4" />
          </button>
        </div>
        {unit && <span className="text-small text-content-secondary">{unit}</span>}
      </div>
    </div>
  );
}
