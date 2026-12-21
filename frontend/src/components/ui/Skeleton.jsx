import { cn } from 'utils/cn';

const shapes = {
  text: 'h-4 rounded-inner',
  circle: 'rounded-full',
  rect: 'rounded-control',
};

/**
 * Loading placeholder with a soft shimmer (static with reduced motion).
 * Hidden from screen readers: mark the loading region with
 * aria-busy="true" (or show a LoadingSpinner with a label).
 * `lines` > 1 with variant "text" renders a paragraph, last line shorter.
 */
export function Skeleton({ variant = 'rect', lines = 1, className }) {
  const base = cn('skeleton-shimmer bg-surface-muted', shapes[variant]);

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

/** Placeholder for a product or supplier card: image, two text lines, a price row. */
export function SkeletonCard({ className }) {
  return (
    <div className={cn('rounded-card border border-line bg-surface-raised p-4', className)} aria-hidden="true">
      <Skeleton className="aspect-[4/3] w-full rounded-control" />
      <Skeleton variant="text" className="mt-4 w-4/5" />
      <Skeleton variant="text" className="mt-2 w-1/2" />
      <div className="mt-5 flex items-center justify-between">
        <Skeleton variant="text" className="h-6 w-1/3" />
        <Skeleton className="h-9 w-24" />
      </div>
    </div>
  );
}
