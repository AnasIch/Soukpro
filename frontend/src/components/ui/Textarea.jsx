import { cn } from 'utils/cn';
import { Field, controlBase, controlState, useFieldIds } from './Field';

/** Multi-line text field with label, hint, error and an optional character counter (`maxLength`). */
export function Textarea({ id: idProp, label, hint, error, required, className, rows = 4, value, maxLength, ref, ...props }) {
  const { id, hintId, errorId, describedBy } = useFieldIds(idProp, { hint, error });
  return (
    <Field id={id} hintId={hintId} errorId={errorId} label={label} hint={hint} error={error} required={required} className={className}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(controlBase, controlState(Boolean(error)), 'resize-y px-3.5 py-2.5')}
        {...props}
      />
      {maxLength && (
        <span className="-mt-1 self-end text-meta tabular-nums text-content-muted" aria-hidden="true">
          {String(value ?? '').length}/{maxLength}
        </span>
      )}
    </Field>
  );
}
