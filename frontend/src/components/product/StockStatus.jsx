import { cn } from 'utils/cn';

export const STOCK = {
  in_stock: { label: 'En stock', dot: 'bg-success', text: 'text-success-700' },
  low: { label: 'Stock limité', dot: 'bg-warning', text: 'text-warning-700' },
  out: { label: 'Rupture', dot: 'bg-danger', text: 'text-danger-700' },
};

/** Colored dot + label for a product's stock level. */
export function StockStatus({ stock, className }) {
  const status = STOCK[stock] ?? STOCK.in_stock;
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-meta', status.text, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} aria-hidden="true" />
      {status.label}
    </span>
  );
}
