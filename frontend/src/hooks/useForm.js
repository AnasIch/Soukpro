import { useCallback, useRef, useState } from 'react';
import { validate } from 'utils/validation';

/**
 * Small form state helper.
 *   const form = useForm(initialValues, schema);
 *   <Input {...form.field('email')} />           value, onChange, onBlur, error, name
 *   <form onSubmit={form.handleSubmit(onValid)}>  validates everything first
 * Errors show after a field is left (blur) or after a submit attempt, then
 * update as the user types. On a failed submit, the first invalid field
 * gets focus. `schema` may change (e.g. merchant vs supplier).
 */
export function useForm(initialValues, schema) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef(null);

  const allErrors = validate(values, schema);
  const visible = (name) => submitted || touched[name];
  const errors = Object.fromEntries(Object.entries(allErrors).filter(([name]) => visible(name)));

  const setValue = useCallback((name, value) => setValues((current) => ({ ...current, [name]: value })), []);

  const field = (name) => ({
    name,
    value: values[name] ?? '',
    error: errors[name],
    onChange: (event) =>
      setValue(name, event.target.type === 'checkbox' ? event.target.checked : event.target.value),
    onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
  });

  const handleSubmit = (onValid) => (event) => {
    event.preventDefault();
    setSubmitted(true);
    const firstInvalid = Object.keys(schema).find((name) => allErrors[name]);
    if (firstInvalid) {
      formRef.current?.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    onValid(values);
  };

  const reset = (next = initialValues) => {
    setValues(next);
    setTouched({});
    setSubmitted(false);
  };

  return { values, errors, setValue, field, handleSubmit, reset, formRef };
}
