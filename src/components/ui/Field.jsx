import { useId } from 'react';
import { cn } from 'utils/cn';
import { AlertCircleIcon } from './icons';

// Shared styles for Input, Select and other form controls.
export const controlBase =
  'w-full rounded-control border bg-surface-raised text-body text-content shadow-control ' +
  'transition-colors duration-fast ease-standard placeholder:text-content-muted ' +
  'focus:outline-none focus:ring-4 ' +
  'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-content-muted disabled:shadow-none';

export function controlState(hasError) {
  return hasError
    ? 'border-danger focus:border-danger focus:ring-danger/20'
    : // content-muted/75 keeps the border at 3:1 against white (WCAG 1.4.11).
      'border-content-muted/75 hover:border-content-muted focus:border-primary focus:ring-primary/20';
}

// Ids that tie a control to its label, hint and error message.
export function useFieldIds(idProp, { hint, error } = {}) {
  const generated = useId();
  const id = idProp ?? generated;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  return {
    id,
    hintId,
    errorId,
    describedBy: error ? errorId : hint ? hintId : undefined,
  };
}

// Label + control + hint/error message layout.
export function Field({ id, hintId, errorId, label, hint, error, required, className, children }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="text-label text-content">
          {label}
          {required && (
            <span className="ms-0.5 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {error ? (
        <p id={errorId} className="flex items-center gap-1.5 text-small text-danger-700">
          <AlertCircleIcon className="h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-small text-content-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
