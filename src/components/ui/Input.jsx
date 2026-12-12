import { cn } from 'utils/cn';
import { Field, controlBase, controlState, useFieldIds } from './Field';

/**
 * Text input with label, hint and error. States: default, focus (keyboard
 * and mouse), error (`error="message"`) and disabled.
 */
export function Input({
  id: idProp,
  label,
  hint,
  error,
  required,
  className,
  inputClassName,
  ref,
  ...props
}) {
  const { id, hintId, errorId, describedBy } = useFieldIds(idProp, { hint, error });

  return (
    <Field
      id={id}
      hintId={hintId}
      errorId={errorId}
      label={label}
      hint={hint}
      error={error}
      required={required}
      className={className}
    >
      <input
        ref={ref}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(controlBase, controlState(Boolean(error)), 'h-11 px-3.5', inputClassName)}
        {...props}
      />
    </Field>
  );
}
