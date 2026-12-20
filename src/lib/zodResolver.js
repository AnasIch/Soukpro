// react-hook-form resolver for zod 4. @hookform/resolvers is not installed:
// its current versions bring an optional peer that conflicts with CRA's
// TypeScript pin, and v3 does not understand zod 4 errors.
// Usage: useForm({ resolver: zodResolver(schema) })

/** Turns zod issues into react-hook-form errors: the first message per field. */
function toFieldErrors(issues) {
  const errors = {};
  issues.forEach((issue) => {
    const name = issue.path.join('.') || 'root';
    if (!errors[name]) errors[name] = { type: issue.code, message: issue.message };
  });
  return errors;
}

export function zodResolver(schema) {
  return async (values) => {
    const result = await schema.safeParseAsync(values);
    return result.success ? { values: result.data, errors: {} } : { values: {}, errors: toFieldErrors(result.error.issues) };
  };
}
