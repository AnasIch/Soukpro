// Joins class names, skipping falsy values: cn('a', cond && 'b', ['c']).
// Note: it does not resolve conflicting Tailwind classes; when overriding a
// component's style through `className`, prefer classes the component does
// not already set.
export function cn(...classes) {
  return classes.flat(Infinity).filter(Boolean).join(' ');
}
