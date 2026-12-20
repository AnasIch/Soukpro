import { Link } from 'react-router-dom';
import { MapPinIcon } from 'components/ui';
import { Rating } from 'components/product/Rating';
import { ROUTES } from 'data/navigation';
import { formatNumber } from 'utils/format';
import { SupplierLogo } from './SupplierLogo';
import { VerifiedBadge } from './VerifiedBadge';

/**
 * Supplier summary. The whole card links to the supplier profile (the name
 * is the link; a stretched overlay makes the rest clickable).
 */
export function SupplierCard({ supplier, headingLevel = 'h3' }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex h-full flex-col rounded-card border border-line bg-surface-raised p-5 transition-[border-color,box-shadow] duration-base ease-standard focus-within:border-primary-300 hover:border-line-strong hover:shadow-card-hover">
      <div className="flex items-start gap-4">
        <SupplierLogo supplier={supplier} />
        <div className="min-w-0">
          <Heading className="truncate text-body font-semibold text-content">
            <Link
              to={ROUTES.supplier(supplier.id)}
              className="rounded-sm outline-none transition-colors duration-fast after:absolute after:inset-0 after:rounded-card group-hover:text-primary-700 focus-visible:after:ring-2 focus-visible:after:ring-primary-500"
            >
              {supplier.name}
            </Link>
          </Heading>
          <p className="mt-0.5 flex items-center gap-1 text-small text-content-secondary">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0 text-content-muted" />
            {supplier.city}
          </p>
        </div>
      </div>

      <p className="mt-4 line-clamp-2 text-small text-content-secondary">{supplier.description}</p>

      <div className="mb-4 mt-4 flex flex-wrap items-center gap-2">
        <VerifiedBadge verified={supplier.verified} />
        <Rating value={supplier.rating} count={supplier.reviewCount} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-small sm:mt-auto">
        <div>
          <dt className="text-meta text-content-muted">Produits</dt>
          <dd className="font-semibold tabular-nums text-content">{formatNumber(supplier.productCount)}</dd>
        </div>
        <div>
          <dt className="text-meta text-content-muted">Répond en</dt>
          <dd className="font-semibold text-content">{supplier.responseTime}</dd>
        </div>
      </dl>
    </article>
  );
}
