import { TrendingDown, TrendingUp } from 'lucide-react';
import { CountUp } from 'components/motion';
import { formatCount } from 'hooks/useCountUp';
import { cn } from 'utils/cn';
import { Card } from './Card';
import { Skeleton } from './Skeleton';

const iconTones = {
  primary: 'bg-primary-50 text-primary-700',
  accent: 'bg-accent-50 text-accent-700',
  success: 'bg-success-50 text-success-700',
  info: 'bg-info-50 text-info-700',
  navy: 'bg-navy text-content-inverse',
};

/**
 * Dashboard figure: label, a value that counts up when it appears, and an
 * optional change versus the previous period.
 *
 * - `value`, `prefix`, `suffix`, `decimals`: the figure ("12 480 MAD" →
 *   value={12480} suffix=" MAD")
 * - `delta`: change in % (positive = up); `deltaLabel`: "vs mois dernier".
 *   `invertDelta` when going down is good (e.g. cancellations).
 * - `icon`: a lucide icon element; `tone`: its color
 * - `variant`: Card variant (default | glass); `loading`: skeleton
 * - other props go to the Card (e.g. `as={Link} to="…" interactive`)
 */
export function StatCard({
  label,
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  delta,
  deltaLabel = 'vs période précédente',
  invertDelta = false,
  icon,
  tone = 'primary',
  hint,
  variant = 'default',
  loading = false,
  className,
  ...cardProps
}) {
  if (loading) {
    return (
      <Card variant={variant} className={className} aria-busy="true">
        <div className="flex items-start justify-between gap-4">
          <Skeleton variant="text" className="w-1/2" />
          <Skeleton className="h-11 w-11 rounded-control" />
        </div>
        <Skeleton variant="text" className="mt-3 h-8 w-2/3" />
        <Skeleton variant="text" className="mt-4 w-1/3" />
        <span className="sr-only">Chargement de « {label} »</span>
      </Card>
    );
  }

  const hasDelta = typeof delta === 'number';
  const up = hasDelta && delta >= 0;
  const good = hasDelta && (invertDelta ? !up : up);
  const TrendIcon = up ? TrendingUp : TrendingDown;

  return (
    <Card variant={variant} className={className} {...cardProps}>
      <div className="flex items-start justify-between gap-4">
        <p className="text-label text-content-secondary">{label}</p>
        {icon && (
          <span
            className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-control [&>svg]:h-6 [&>svg]:w-6', iconTones[tone])}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>
      <p className="mt-1 text-h1 font-bold tabular-nums tracking-tight text-content">
        <CountUp value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
      </p>
      {(hasDelta || hint) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-small">
          {hasDelta && (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold tabular-nums',
                good ? 'bg-success-50 text-success-700' : 'bg-danger-50 text-danger-700'
              )}
            >
              <TrendIcon className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only">{up ? 'En hausse de' : 'En baisse de'}</span>
              {up ? '+' : '−'}
              {formatCount(Math.abs(delta), 1)} %
            </span>
          )}
          {hasDelta && <span className="text-content-muted">{deltaLabel}</span>}
          {hint && !hasDelta && <span className="text-content-muted">{hint}</span>}
        </div>
      )}
    </Card>
  );
}
