import { StarIcon } from 'components/ui';
import { cn } from 'utils/cn';
import { formatNumber, formatRating } from 'utils/format';

/** Star + average + review count: "★ 4,8 (126)". */
export function Rating({ value, count, className }) {
  const label = `Note ${formatRating(value)} sur 5${count ? `, ${formatNumber(count)} avis` : ''}`;
  return (
    <span role="img" aria-label={label} className={cn('inline-flex items-center gap-1 text-meta', className)}>
      <StarIcon className="h-4 w-4 fill-accent-500 text-accent-600" />
      <span className="tabular-nums text-content">{formatRating(value)}</span>
      {count !== undefined && <span className="tabular-nums text-content-muted">({formatNumber(count)})</span>}
    </span>
  );
}
