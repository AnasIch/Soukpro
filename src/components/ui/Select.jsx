import { cn } from 'utils/cn';
import { Field, controlBase, controlState, useFieldIds } from './Field';
import { ChevronDownIcon } from './icons';

/**
 * Native select (best on mobile and for accessibility), styled like Input.
 * `options`: [{ value, label, disabled? }]. `placeholder` adds an empty,
 * unselectable first option.
 */
export function Select({
  id: idProp,
  label,
  hint,
  error,
  required,
  options = [],
  placeholder,
  value,
  defaultValue,
  className,
  selectClassName,
  children,
  ref,
  ...props
}) {
  const { id, hintId, errorId, describedBy } = useFieldIds(idProp, { hint, error });
  const isControlled = value !== undefined;
  const valueProps = isControlled
    ? { value }
    : { defaultValue: defaultValue ?? (placeholder ? '' : undefined) };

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
        <select
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            controlBase,
            controlState(Boolean(error)),
            'h-11 cursor-pointer appearance-none pe-10 ps-3.5',
            selectClassName
          )}
          {...valueProps}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
          {children}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" />
      </div>
    </Field>
  );
}
