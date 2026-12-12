import { cn } from 'utils/cn';

const sizes = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-10 w-10',
};

/**
 * Spinning loader. With a `label` (default) it is announced to screen
 * readers; pass `label={null}` when it sits inside something that already
 * announces loading (e.g. a busy Button).
 */
export function LoadingSpinner({ size = 'md', label = 'Chargement…', className }) {
  const spinner = (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn(
        'animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]',
        sizes[size],
        className
      )}
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-20" />
      <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );

  if (!label) return spinner;

  return (
    <span role="status" className="inline-flex text-primary">
      {spinner}
      <span className="sr-only">{label}</span>
    </span>
  );
}
