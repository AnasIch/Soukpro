import { SUPPLIER_STATUSES, USER_STATUSES } from 'data/accountStatuses';
import { ORDER_STATUSES } from 'data/orderStatuses';
import { PRODUCT_STATUSES } from 'data/productStatuses';
import { Badge } from './Badge';

const STATUS_MAPS = { order: ORDER_STATUSES, supplier: SUPPLIER_STATUSES, user: USER_STATUSES, product: PRODUCT_STATUSES };

/**
 * Status as a badge: French label, icon and color, so the state never
 * relies on color alone.
 * - `kind`: order (default, data/orderStatuses.js) | supplier | user
 *   (data/accountStatuses.js) | product (data/productStatuses.js)
 * - `status`: a key of that map (e.g. "DELIVERED", "PENDING", "ACTIVE")
 * - `label`: replaces the map's label (same icon and color)
 * Unknown statuses fall back to a neutral badge showing the raw value.
 */
export function StatusBadge({ status, kind = 'order', size = 'sm', label: labelOverride, className }) {
  const meta = STATUS_MAPS[kind]?.[status];
  if (!meta) {
    return (
      <Badge size={size} className={className}>
        {status}
      </Badge>
    );
  }
  const { variant, Icon } = meta;
  const label = labelOverride ?? meta.label;
  return (
    <Badge variant={variant} size={size} className={className}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}
