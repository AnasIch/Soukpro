import { Link } from 'react-router-dom';
import { BadgeCheck, CircleX, Eye, EyeOff, ExternalLink, Star, Trash2 } from 'lucide-react';
import { StockStatus } from 'components/product/StockStatus';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from 'components/shadcn/sheet';
import { Button, StatusBadge } from 'components/ui';
import { ADMIN_ROUTES } from 'data/adminNavigation';
import { ROUTES } from 'data/navigation';
import { formatDate, formatNumber, formatPrice, formatQuantity } from 'utils/format';
import { unsplash } from 'utils/images';

function Detail({ label, children }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5 text-small">
      <dt className="text-content-secondary">{label}</dt>
      <dd className="min-w-0 break-words text-content">{children ?? '—'}</dd>
    </div>
  );
}

const linkClass = 'focus-ring rounded-inner font-medium text-primary-700 hover:underline';

/**
 * Product details: offer, price tiers, visibility and why, moderation
 * history. The admin does not edit a product; it approves or rejects a
 * submitted one, or deletes it (`onAction('approve' | 'reject' | 'delete')`).
 */
export function ProductDetailsSheet({ product, open, onOpenChange, onAction }) {
  const image = product && unsplash(product.photo, { width: 480, height: 300 });
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="end" className="gap-0 p-0 sm:max-w-lg">
        {product && (
          <>
            <SheetHeader className="border-b border-border">
              <SheetTitle>{product.name}</SheetTitle>
              <SheetDescription>
                {product.brand}, chez {product.supplier.name}
              </SheetDescription>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <StatusBadge kind="product" status={product.status} />
                {product.visible ? (
                  <span className="inline-flex items-center gap-1.5 text-small font-medium text-success-700">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    Visible dans le catalogue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-small font-medium text-content-secondary">
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                    Masqué : {product.hiddenReason.toLowerCase()}
                  </span>
                )}
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {product.status === 'PENDING' && (
                <p className="mb-5 rounded-control bg-warning-50 px-4 py-3 text-small text-warning-700">
                  Ce produit attend votre validation. Vérifiez le nom, la photo et les prix avant de le publier.
                </p>
              )}
              {product.status === 'REJECTED' && product.rejectionReason && (
                <div className="mb-5 rounded-control bg-danger-50 px-4 py-3 text-small text-danger-700">
                  <p className="font-semibold">Motif du refus</p>
                  <p className="mt-0.5">{product.rejectionReason}</p>
                </div>
              )}
              <img
                src={image.src}
                srcSet={image.srcSet}
                alt={product.alt ?? ''}
                width="480"
                height="300"
                loading="lazy"
                decoding="async"
                className="aspect-[8/5] w-full rounded-control bg-muted object-cover"
              />

              <section aria-labelledby="product-prices" className="mt-6">
                <h3 id="product-prices" className="text-label text-content">
                  Prix par quantité
                </h3>
                <table className="mt-2 w-full text-small">
                  <caption className="sr-only">Prix unitaire selon la quantité commandée</caption>
                  <thead>
                    <tr className="border-b border-border text-start text-content-secondary">
                      <th scope="col" className="py-2 text-start font-medium">
                        À partir de
                      </th>
                      <th scope="col" className="py-2 text-end font-medium">
                        Prix par {product.unit}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {product.priceTiers.map((tier) => (
                      <tr key={tier.from}>
                        <td className="py-2 text-content">{formatQuantity(product, tier.from)}</td>
                        <td className="py-2 text-end font-semibold tabular-nums text-content">{formatPrice(tier.price)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>

              <section aria-labelledby="product-offer" className="mt-6">
                <h3 id="product-offer" className="text-label text-content">
                  Offre
                </h3>
                <dl className="mt-1 divide-y divide-border">
                  <Detail label="Fournisseur">
                    <span className="flex flex-wrap items-center gap-2">
                      <Link to={`${ADMIN_ROUTES.suppliers}?fournisseur=${product.supplier.id}`} className={linkClass}>
                        {product.supplier.name}
                      </Link>
                      {product.supplier.status !== 'APPROVED' && <StatusBadge kind="supplier" status={product.supplier.status} />}
                    </span>
                  </Detail>
                  <Detail label="Catégorie">
                    <Link to={`${ADMIN_ROUTES.products}?categorie=${product.category}`} className={linkClass}>
                      {product.categoryName}
                    </Link>
                  </Detail>
                  <Detail label="Marque">{product.brand}</Detail>
                  <Detail label="Description">{product.description && <span className="whitespace-pre-line">{product.description}</span>}</Detail>
                  <Detail label="Minimum de commande">{formatQuantity(product, product.minQuantity)}</Detail>
                  <Detail label="Stock">
                    <StockStatus stock={product.stock} className="text-small" />
                  </Detail>
                  <Detail label="Avis">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-4 w-4 fill-accent text-accent" aria-hidden="true" />
                      {product.rating.toLocaleString('fr-MA')} sur 5 ({formatNumber(product.reviewCount)} avis)
                    </span>
                  </Detail>
                  <Detail label="Commandes">{formatNumber(product.orderCount)}</Detail>
                  <Detail label="Mis en ligne le">{formatDate(product.createdAt)}</Detail>
                </dl>
              </section>

              {product.history?.length > 0 && (
                <section aria-labelledby="product-history" className="mt-6">
                  <h3 id="product-history" className="text-label text-content">
                    Historique
                  </h3>
                  <ol className="mt-2 flex flex-col gap-2.5">
                    {[...product.history].reverse().map((step) => (
                      <li key={`${step.status}-${step.at}`} className="text-small">
                        <div className="flex items-center justify-between gap-3">
                          <StatusBadge kind="product" status={step.status} />
                          <time dateTime={step.at} className="text-content-secondary">
                            {formatDate(step.at)}
                          </time>
                        </div>
                        {step.reason && <p className="mt-1 text-content-secondary">Motif : {step.reason}</p>}
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <p className="mt-6 rounded-control bg-muted px-4 py-3 text-small text-content-secondary">
                Les fournisseurs gèrent leurs offres. L’administration valide, refuse ou supprime les produits, sans les modifier.
              </p>
            </div>

            <SheetFooter className="flex-wrap gap-2 border-t border-border sm:justify-between">
              <Button
                variant="ghost"
                className="!text-danger-700 hover:!bg-danger-50"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => onAction('delete')}
              >
                Supprimer
              </Button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                {product.visible && (
                  <Button
                    as="a"
                    href={ROUTES.product(product.id)}
                    target="_blank"
                    rel="noreferrer"
                    variant="outline"
                    leftIcon={<ExternalLink className="h-4 w-4" />}
                  >
                    Voir sur le site
                    <span className="sr-only"> (nouvel onglet)</span>
                  </Button>
                )}
                {product.status === 'PENDING' && (
                  <>
                    <Button variant="outline" leftIcon={<CircleX className="h-4 w-4" />} onClick={() => onAction('reject')}>
                      Refuser
                    </Button>
                    <Button leftIcon={<BadgeCheck className="h-4 w-4" />} onClick={() => onAction('approve')}>
                      Publier
                    </Button>
                  </>
                )}
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
