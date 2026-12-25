import { useMemo } from 'react';
import { useCart } from 'context/CartContext';
import { previewCart } from 'services/checkoutService';
import { useServiceQuery } from './useServiceQuery';

const EMPTY_PREVIEW = { groups: [], missing: [], total: 0, orderCount: 0, issueCount: 0 };

/**
 * The cart read against the live catalogue (services/checkoutService
 * previewCart): lines grouped by supplier with today's prices and what stops
 * a line from being ordered. Refetches when the cart or the data changes.
 * Returns useServiceQuery's { data, loading, error, reload } plus `items`.
 */
export function useCartPreview() {
  const { items } = useCart();
  const key = useMemo(
    () =>
      JSON.stringify(
        Object.entries(items).sort(([a], [b]) => a.localeCompare(b))
      ),
    [items]
  );
  const empty = Object.keys(items).length === 0;
  const query = useServiceQuery(() => (empty ? Promise.resolve(EMPTY_PREVIEW) : previewCart(items)), [key]);
  return { ...query, data: empty ? EMPTY_PREVIEW : query.data, loading: empty ? false : query.loading, items };
}
