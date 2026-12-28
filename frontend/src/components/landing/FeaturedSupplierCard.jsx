import { Link } from 'react-router-dom';
import { Rating } from 'components/product/Rating';
import { SupplierLogo } from 'components/supplier/SupplierLogo';
import { VerifiedBadge } from 'components/supplier/VerifiedBadge';
import { ArrowRightIcon, Badge, BadgeCheckIcon, MapPinIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { unsplash } from 'utils/images';

/** Supplier with a photo of one of its products (its logo when it has none). The whole card is one link. */
export function FeaturedSupplierCard({ supplier, photo }) {
  const image = photo && unsplash(photo, { width: 160, height: 176 });
  return (
    <article className="hover-lift relative flex h-full gap-4 rounded-card border border-line bg-surface-raised p-3 shadow-card focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-surface sm:gap-5">
      {image ? (
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt=""
          width="160"
          height="176"
          loading="lazy"
          className="w-28 shrink-0 self-stretch rounded-control object-cover sm:w-40"
        />
      ) : (
        <SupplierLogo supplier={supplier} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-2 pe-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-h3 text-content">
            <Link to={ROUTES.supplier(supplier.id)} className="outline-none after:absolute after:inset-0 after:rounded-card">
              {supplier.name}
            </Link>
          </h3>
          {supplier.verified ? (
            <Badge variant="success">
              <BadgeCheckIcon />
              Vérifié
            </Badge>
          ) : (
            <VerifiedBadge verified={false} />
          )}
        </div>
        <p className="line-clamp-1 text-small text-content-secondary">{supplier.categoryNames.join(', ')}</p>
        <Rating value={supplier.rating} count={supplier.reviewCount} />
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <p className="flex items-center gap-1 text-small text-content-secondary">
            <MapPinIcon className="h-4 w-4 shrink-0 text-content-muted" />
            {supplier.city}
          </p>
          <span
            className="inline-flex items-center gap-1.5 rounded-control border border-primary-300 px-3 py-1.5 text-small font-semibold text-primary-700"
            aria-hidden="true"
          >
            Voir le profil
            <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />
          </span>
        </div>
      </div>
    </article>
  );
}
