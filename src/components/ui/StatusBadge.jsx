import { ORDER_STATUSES } from 'data/orderStatuses';
import { Badge } from './Badge';

/**
 * Order status, from the order lifecycle in src/data/orderStatuses.js
 * (each checkout creates one order per supplier, each with its own status).
 * Unknown statuses fall back to a neutral badge showing the raw value.
 */
export function StatusBadge({ status, size = 'sm', className }) {
  const meta = ORDER_STATUSES[status];
  if (!meta) {
    return (
      <Badge size={size} className={className}>
        {status}
      </Badge>
    );
  }
  const { label, variant, Icon } = meta;
  return (
    <Badge variant={variant} size={size} className={className}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}
