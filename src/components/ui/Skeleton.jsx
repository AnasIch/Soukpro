import { cn } from 'utils/cn';

const shapes = {
  text: 'h-4 rounded',
  circle: 'rounded-full',
  rect: 'rounded-control',
};

/**
 * Loading placeholder. Hidden from screen readers: mark the region being
 * loaded with aria-busy="true" (or show a LoadingSpinner with a label).
 * `lines` > 1 with variant "text" renders a paragraph, last line shorter.
 */
export function Skeleton({ variant = 'rect', lines = 1, className }) {
  const base = cn('animate-pulse bg-line/70 motion-reduce:animate-none', shapes[variant]);

  if (variant === 'text' && lines > 1) {
    return (
      <div className={cn('flex flex-col gap-2', className)} aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className={cn(base, i === lines - 1 ? 'w-3/5' : 'w-full')} />
        ))}
      </div>
    );
  }

  return <div className={cn(base, className)} aria-hidden="true" />;
}
