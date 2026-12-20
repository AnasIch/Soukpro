import { formatPrice, formatPriceRounded } from 'utils/format';
import { cn } from 'lib/utils';

/**
 * An amount in dirhams, French style ("12 480,00 MAD"), with tabular
 * figures so columns line up. `rounded` drops the centimes (totals, KPIs).
 */
export function MoneyText({ value, rounded = false, className }) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return <span className={cn('text-content-muted', className)}>—</span>;
  }
  return (
    <span className={cn('whitespace-nowrap tabular-nums', className)}>
      {rounded ? formatPriceRounded(value) : formatPrice(value)}
    </span>
  );
}
