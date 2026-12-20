import { cn } from 'utils/cn';
import { Field, controlBase, controlState, useFieldIds } from './Field';

/**
 * Text input with label, hint and error. States: default, focus (keyboard
 * and mouse), error (`error="message"`) and disabled. `leftIcon`: a
 * decorative icon inside the field, at the start. `endAdornment`: an
 * interactive element (e.g. a show-password button) inside the field, at the end.
 */
export function Input({
  id: idProp,
  label,
  hint,
  error,
  required,
  className,
  inputClassName,
  leftIcon,
  endAdornment,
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
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute start-3.5 top-1/2 flex -translate-y-1/2 text-content-muted [&>svg]:h-[1.125rem] [&>svg]:w-[1.125rem]" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(controlBase, controlState(Boolean(error)), 'h-11 px-3.5', leftIcon && 'ps-10', endAdornment && 'pe-11', inputClassName)}
          {...props}
        />
        {endAdornment && <span className="absolute end-1 top-1/2 flex -translate-y-1/2">{endAdornment}</span>}
      </div>
    </Field>
  );
}
