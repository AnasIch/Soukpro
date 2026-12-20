import { useId } from 'react';
import { cn } from 'utils/cn';

/** Checkbox with a label (which can contain links) and an optional error. */
export function Checkbox({ id: idProp, label, error, className, ...props }) {
  const generated = useId();
  const id = idProp ?? generated;
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <div className="flex items-start gap-2.5">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'focus-ring mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-primary',
            error && 'outline outline-1 outline-danger'
          )}
          {...props}
        />
        <label htmlFor={id} className="cursor-pointer text-small text-content-secondary">
          {label}
        </label>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 ps-[1.625rem] text-small text-danger-700">
          {error}
        </p>
      )}
    </div>
  );
}
