import { Link } from 'react-router-dom';
import { QuantityStepper } from 'components/product/QuantityStepper';
import { AlertTriangleIcon, ClockIcon, MapPinIcon, StoreIcon, XIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { CART_MAX_QUANTITY } from 'services/rules';
import { cn } from 'utils/cn';
import { formatPrice, formatQuantity, unitPriceFor } from 'utils/format';
import { unsplash } from 'utils/images';

/** The tier price for the quantity typed, before the preview comes back. */
const lineProduct = (line) => ({ price: line.basePrice, minQuantity: line.minQuantity, unit: line.unit, unitPlural: line.unitPlural });

/** One cart line: photo, name, tier price, quantity, total, remove, and why it cannot be ordered. */
function CartLine({ line, quantity, onQuantityChange, onRemove }) {
  const image = line.photo ? unsplash(line.photo, { width: 160, height: 160 }) : null;
  const unitPrice = unitPriceFor(lineProduct(line), quantity);
  const unavailable = line.issue && line.issue.code !== 'below_minimum' && line.issue.code !== 'too_many';
  return (
    <li className={cn('flex gap-4 py-4', unavailable && 'opacity-80')}>
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-control border border-line bg-surface-muted">
        {image && <img src={image.src} srcSet={image.srcSet} alt={line.alt ?? ''} width="80" height="80" loading="lazy" className="h-full w-full object-cover" />}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link to={ROUTES.product(line.productId)} className="focus-ring rounded-sm text-body font-semibold text-content hover:text-primary-700">
            {line.name}
          </Link>
          <p className="mt-0.5 text-small text-content-secondary">
            {line.brand && <span>{line.brand} · </span>}
            <span className="tabular-nums">{formatPrice(unitPrice)}</span> HT / {line.unit}
          </p>
          <p className="mt-0.5 text-meta text-content-muted">Minimum {formatQuantity(lineProduct(line), line.minQuantity)}</p>
          {line.issue && (
            <p className="mt-2 flex items-start gap-1.5 text-small font-medium text-danger-700">
              <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {line.issue.message}
            </p>
          )}
        </div>
        <div className="flex items-end justify-between gap-4 sm:flex-col sm:items-end">
          {unavailable ? (
            <span className="text-small text-content-muted">Quantité : {formatQuantity(lineProduct(line), quantity)}</span>
          ) : (
            <QuantityStepper
              label={`Quantité de ${line.name}`}
              className="[&>label]:sr-only"
              value={quantity}
              min={line.minQuantity}
              max={CART_MAX_QUANTITY}
              onChange={onQuantityChange}
            />
          )}
          <p className="text-end">
            <span className="block text-meta text-content-muted">Total HT</span>
            <span className={cn('text-body font-bold tabular-nums', line.issue ? 'text-content-muted line-through' : 'text-content')}>
              {formatPrice(Math.round(quantity * unitPrice * 100) / 100)}
            </span>
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Retirer ${line.name} du panier`}
        className="focus-ring -me-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-content-muted transition-colors duration-fast hover:bg-surface-muted hover:text-danger-700"
      >
        <XIcon className="h-4 w-4" />
      </button>
    </li>
  );
}

/**
 * A supplier's part of the cart: it becomes one order, answered by that
 * supplier on its own. `quantityOf` reads the cart itself, so typing is
 * instant while the preview catches up.
 */
export function CartSupplierGroup({ group, quantityOf, onQuantityChange, onRemove }) {
  const headingId = `panier-${group.supplier.id}`;
  return (
    <section aria-labelledby={headingId} className="rounded-card border border-line bg-surface-raised shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-5 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-primary-50 text-primary-700">
            <StoreIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 id={headingId} className="text-h3 text-content">
              <Link to={ROUTES.supplier(group.supplier.id)} className="focus-ring rounded-sm hover:text-primary-700">
                {group.supplier.name}
              </Link>
            </h2>
            <p className="flex flex-wrap items-center gap-x-3 text-small text-content-secondary">
              {group.supplier.city && (
                <span className="flex items-center gap-1">
                  <MapPinIcon className="h-3.5 w-3.5 text-content-muted" />
                  {group.supplier.city}
                </span>
              )}
              {group.supplier.responseTime && (
                <span className="flex items-center gap-1">
                  <ClockIcon className="h-3.5 w-3.5 text-content-muted" />
                  Répond en {group.supplier.responseTime}
                </span>
              )}
            </p>
          </div>
        </div>
        <p className="text-end">
          <span className="block text-meta text-content-muted">Commande séparée</span>
          <span className="text-body font-bold tabular-nums text-content">{formatPrice(group.total)}</span>
        </p>
      </header>
      <ul className="divide-y divide-line px-5">
        {group.lines.map((line) => (
          <CartLine
            key={line.productId}
            line={line}
            quantity={quantityOf(line.productId) || line.quantity}
            onQuantityChange={(quantity) => onQuantityChange(line.productId, quantity)}
            onRemove={() => onRemove(line.productId)}
          />
        ))}
      </ul>
    </section>
  );
}
