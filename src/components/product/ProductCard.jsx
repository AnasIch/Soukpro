import { Link } from 'react-router-dom';
import { Button, BadgeCheckIcon, CartIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { cn } from 'utils/cn';
import { formatPrice, formatQuantity } from 'utils/format';
import { unsplash } from 'utils/images';
import { Rating } from './Rating';
import { StockStatus } from './StockStatus';

/**
 * Wholesale product card. Expects a catalogue product (data/selectors.js):
 * image, category, rating, name, brand, supplier with verification, price
 * per unit of sale, minimum order, stock, and Details / Add to cart.
 */
export function ProductCard({ product, onAddToCart, headingLevel = 'h3' }) {
  const Heading = headingLevel;
  const image = unsplash(product.photo, { width: 400, height: 300 });
  const unavailable = product.stock === 'out';
  const url = ROUTES.product(product.id);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface-raised transition-[border-color,box-shadow] duration-base ease-standard hover:border-line-strong hover:shadow-card-hover">
      <Link to={url} tabIndex={-1} aria-hidden="true" className="relative block overflow-hidden bg-surface-muted">
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt=""
          width="400"
          height="300"
          loading="lazy"
          decoding="async"
          className={cn(
            'aspect-[4/3] w-full object-cover transition-transform duration-slow ease-emphasized group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100',
            unavailable && 'opacity-60 grayscale'
          )}
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-meta uppercase tracking-eyebrow text-content-muted">{product.categoryName}</p>
          <Rating value={product.rating} count={product.reviewCount} className="shrink-0" />
        </div>

        <Heading className="mt-2 line-clamp-2 text-body sm:min-h-12 font-semibold text-content">
          <Link to={url} className="focus-ring rounded-sm transition-colors duration-fast hover:text-primary-700">
            {product.name}
          </Link>
        </Heading>

        <dl className="mt-2 space-y-0.5 text-small">
          <div className="flex gap-1">
            <dt className="text-content-muted">Marque</dt>
            <dd className="truncate font-medium text-content-secondary">{product.brand}</dd>
          </div>
          <div className="flex min-w-0 items-center gap-1">
            <dt className="sr-only">Fournisseur</dt>
            <dd className="flex min-w-0 items-center gap-1 text-content-secondary">
              <span className="truncate">{product.supplier.name}</span>
              {product.supplier.verified && (
                <BadgeCheckIcon
                  role="img"
                  aria-hidden={false}
                  aria-label="Fournisseur vérifié"
                  className="h-4 w-4 shrink-0 text-primary"
                />
              )}
              <span className="shrink-0 text-content-muted">· {product.supplier.city}</span>
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-2 border-t border-line pt-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-1">
                <span className="text-h3 font-bold tabular-nums text-content">{formatPrice(product.price)}</span>
                <span className="text-small text-content-muted">/ {product.unit}</span>
              </p>
              <p className="mt-0.5 text-meta text-content-secondary">
                Min. {formatQuantity(product, product.minQuantity)}
              </p>
            </div>
            <StockStatus stock={product.stock} className="shrink-0 pb-0.5" />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button as={Link} to={url} variant="outline" aria-label={`Voir les détails de ${product.name}`}>
              Détails
            </Button>
            <Button
              onClick={() => onAddToCart?.(product)}
              disabled={unavailable}
              leftIcon={unavailable ? undefined : <CartIcon className="h-4 w-4" />}
              aria-label={unavailable ? `${product.name} indisponible` : `Ajouter ${product.name} au panier`}
            >
              {unavailable ? 'Indisponible' : 'Ajouter'}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
