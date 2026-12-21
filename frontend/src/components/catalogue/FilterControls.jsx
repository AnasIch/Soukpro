import { useId, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDownIcon } from 'components/ui';
import { cn } from 'utils/cn';
import { formatNumber } from 'utils/format';
import { duration, ease } from 'utils/motion';

/** Collapsible filter section. `activeCount` shows how many options are selected. */
export function FilterGroup({ title, activeCount = 0, defaultOpen = true, children }) {
  // A group with an active filter always starts open.
  const [open, setOpen] = useState(defaultOpen || activeCount > 0);
  const panelId = useId();
  return (
    <section className="border-b border-line py-4 last:border-b-0">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panelId}
          className="focus-ring flex w-full items-center justify-between gap-2 rounded-sm text-start text-label text-content"
        >
          <span className="flex items-center gap-2">
            {title}
            {activeCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-50 px-1.5 text-meta text-primary-700">
                {activeCount}
              </span>
            )}
          </span>
          <ChevronDownIcon
            className={cn(
              'h-4 w-4 text-content-muted transition-transform duration-base ease-standard',
              open && 'rotate-180'
            )}
          />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: duration.fast } }}
            transition={{ duration: duration.base, ease: ease.standard }}
            className="pt-3"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

const optionRow =
  'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-sm text-small text-content-secondary transition-colors duration-fast hover:text-content';
const inputClass = 'h-4 w-4 shrink-0 cursor-pointer border-line-strong accent-primary focus-ring';

function OptionLabel({ label, count }) {
  return (
    <>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count !== undefined && <span className="shrink-0 text-meta tabular-nums text-content-muted">{formatNumber(count)}</span>}
    </>
  );
}

/**
 * Multi-select list. `options`: [{ value, label, count }]. Options with no
 * matching product are disabled unless already selected. Long lists show
 * `visible` options and a "Voir plus" toggle.
 */
export function CheckboxList({ name, options, selected, onToggle, visible = 6 }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? options : options.slice(0, visible);
  return (
    <div>
      <ul className="space-y-0.5">
        {shown.map((option) => {
          const checked = selected.includes(option.value);
          const disabled = !checked && option.count === 0;
          return (
            <li key={option.value}>
              <label className={cn(optionRow, disabled && 'cursor-not-allowed opacity-50 hover:text-content-secondary')}>
                <input
                  type="checkbox"
                  name={name}
                  value={option.value}
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onToggle(option.value)}
                  className={cn(inputClass, 'rounded')}
                />
                <OptionLabel label={option.label} count={option.count} />
              </label>
            </li>
          );
        })}
      </ul>
      {options.length > visible && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="focus-ring mt-2 rounded-sm text-small font-medium text-primary-700 hover:text-primary-800"
        >
          {expanded ? 'Voir moins' : `Voir plus (${options.length - visible})`}
        </button>
      )}
    </div>
  );
}

/** Single choice with an "all" option first (value null). */
export function RadioList({ name, options, value, onChange, allLabel }) {
  const all = [{ value: null, label: allLabel }, ...options];
  return (
    <ul className="space-y-0.5">
      {all.map((option) => (
        <li key={String(option.value)}>
          <label className={optionRow}>
            <input
              type="radio"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className={cn(inputClass, 'rounded-full')}
            />
            <OptionLabel label={option.label} count={option.count} />
          </label>
        </li>
      ))}
    </ul>
  );
}

/** One checkbox with a description, e.g. "Fournisseurs vérifiés uniquement". */
export function ToggleOption({ label, count, checked, onChange }) {
  return (
    <label className={optionRow}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className={cn(inputClass, 'rounded')} />
      <OptionLabel label={label} count={count} />
    </label>
  );
}
