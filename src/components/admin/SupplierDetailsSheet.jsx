import { Link } from 'react-router-dom';
import { BadgeCheck, CircleX, ExternalLink, EyeOff, PauseCircle, PlayCircle } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from 'components/shadcn/sheet';
import { SupplierLogo } from 'components/supplier/SupplierLogo';
import { Button, Skeleton, StatusBadge } from 'components/ui';
import { ADMIN_ROUTES } from 'data/adminNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { listProducts } from 'services/productService';
import { formatDate, formatDateTime, formatNumber, formatPriceRounded } from 'utils/format';

const PRODUCTS_SHOWN = 6;

function Detail({ label, children }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5 text-small">
      <dt className="text-content-secondary">{label}</dt>
      <dd className="min-w-0 break-words text-content">{children || '—'}</dd>
    </div>
  );
}

function Figure({ label, value }) {
  return (
    <div className="rounded-control bg-muted px-3 py-2.5">
      <dt className="text-meta text-content-secondary">{label}</dt>
      <dd className="mt-0.5 text-label tabular-nums text-content">{value}</dd>
    </div>
  );
}

/** The supplier's products (loaded only while the panel is open). */
function SupplierProducts({ supplier }) {
  const { data, loading, error, reload } = useServiceQuery(listProducts);
  const products = data?.filter((product) => product.supplierId === supplier.id) ?? [];

  let body;
  if (loading) {
    body = (
      <div className="flex flex-col gap-2" aria-busy="true">
        <Skeleton variant="text" className="w-3/4" />
        <Skeleton variant="text" className="w-2/3" />
      </div>
    );
  } else if (error) {
    body = (
      <p className="text-small text-danger-700">
        {error.message}{' '}
        <button type="button" onClick={reload} className="focus-ring rounded-inner font-semibold underline">
          Réessayer
        </button>
      </p>
    );
  } else if (!products.length) {
    body = <p className="text-small text-content-secondary">Aucun produit pour le moment.</p>;
  } else {
    body = (
      <ul className="divide-y divide-border">
        {products.slice(0, PRODUCTS_SHOWN).map((product) => (
          <li key={product.id} className="flex items-center justify-between gap-3 py-2 text-small">
            <span className="min-w-0 truncate text-content">{product.name}</span>
            <span className="shrink-0 tabular-nums text-content-secondary">{formatPriceRounded(product.priceMin)}</span>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section aria-labelledby="supplier-products" className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <h3 id="supplier-products" className="text-label text-content">
          Produits
        </h3>
        {products.length > 0 && (
          <Link
            to={`${ADMIN_ROUTES.products}?fournisseur=${supplier.id}`}
            className="focus-ring rounded-inner text-small font-medium text-primary-700 hover:underline"
          >
            Voir les {formatNumber(products.length)}
          </Link>
        )}
      </div>
      {supplier.status !== 'APPROVED' && products.length > 0 && (
        <p className="mt-2 flex items-center gap-2 text-small text-content-secondary">
          <EyeOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          Masqués du catalogue public tant que le fournisseur n’est pas approuvé.
        </p>
      )}
      <div className="mt-2">{body}</div>
    </section>
  );
}

/**
 * Supplier details in a side panel: profile, figures, products, status
 * history and the decision for its status. `onAction(action)` opens the
 * confirmation (approve, reject, suspend, reactivate).
 */
export function SupplierDetailsSheet({ supplier, open, onOpenChange, onAction }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="end" className="gap-0 p-0 sm:max-w-lg">
        {supplier && (
          <>
            <SheetHeader className="border-b border-border">
              <div className="flex items-center gap-4">
                <SupplierLogo supplier={supplier} />
                <div className="min-w-0">
                  <SheetTitle className="truncate">{supplier.name}</SheetTitle>
                  <SheetDescription className="truncate">
                    {[supplier.city, supplier.businessCategoryName].filter(Boolean).join(', ')}
                  </SheetDescription>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusBadge kind="supplier" status={supplier.status} />
                <span className="text-meta text-content-muted">Demande du {formatDate(supplier.createdAt)}</span>
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {supplier.status === 'PENDING' && (
                <p className="mb-5 rounded-control bg-warning-50 px-4 py-3 text-small text-warning-700">
                  Cette demande attend votre décision. Vérifiez les informations avant d’approuver.
                </p>
              )}
              {supplier.status === 'REJECTED' && supplier.rejectionReason && (
                <div className="mb-5 rounded-control bg-danger-50 px-4 py-3 text-small text-danger-700">
                  <p className="font-semibold">Motif du rejet</p>
                  <p className="mt-0.5">{supplier.rejectionReason}</p>
                </div>
              )}

              {supplier.description && <p className="text-small text-content-secondary">{supplier.description}</p>}

              <dl className="mt-5 grid grid-cols-3 gap-2">
                <Figure label="Produits" value={`${formatNumber(supplier.publicProductCount)} / ${formatNumber(supplier.productCount)}`} />
                <Figure label="Commandes" value={formatNumber(supplier.orderCount)} />
                <Figure label="CA livré" value={formatPriceRounded(supplier.revenue)} />
              </dl>
              <p className="mt-1.5 text-meta text-content-muted">Produits : visibles / total.</p>

              <section aria-labelledby="supplier-contact" className="mt-6">
                <h3 id="supplier-contact" className="text-label text-content">
                  Contact et entreprise
                </h3>
                <dl className="mt-1 divide-y divide-border">
                  <Detail label="Responsable">{supplier.contactName}</Detail>
                  <Detail label="Email">{supplier.email}</Detail>
                  <Detail label="Téléphone">{supplier.phone}</Detail>
                  <Detail label="Adresse">{[supplier.address, supplier.city].filter(Boolean).join(', ')}</Detail>
                  <Detail label="Région">{supplier.region}</Detail>
                  <Detail label="Activité depuis">{supplier.since}</Detail>
                  {supplier.userId && (
                    <Detail label="Compte">
                      <Link
                        to={`${ADMIN_ROUTES.users}?compte=${supplier.userId}`}
                        className="focus-ring rounded-inner font-medium text-primary-700 hover:underline"
                      >
                        Voir le compte utilisateur
                      </Link>
                    </Detail>
                  )}
                </dl>
              </section>

              <SupplierProducts supplier={supplier} />

              <section aria-labelledby="supplier-history" className="mt-6">
                <h3 id="supplier-history" className="text-label text-content">
                  Historique
                </h3>
                <ol className="mt-2 flex flex-col gap-2.5">
                  {[...supplier.history].reverse().map((step) => (
                    <li key={`${step.status}-${step.at}`} className="text-small">
                      <div className="flex items-center justify-between gap-3">
                        <StatusBadge kind="supplier" status={step.status} />
                        <time dateTime={step.at} className="text-content-secondary">
                          {formatDateTime(step.at)}
                        </time>
                      </div>
                      {step.reason && <p className="mt-1 text-content-secondary">Motif : {step.reason}</p>}
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            <SheetFooter className="flex-wrap gap-2 border-t border-border">
              {supplier.status === 'APPROVED' && (
                <Button
                  as="a"
                  href={`/fournisseurs/${supplier.id}`}
                  target="_blank"
                  rel="noreferrer"
                  variant="ghost"
                  leftIcon={<ExternalLink className="h-4 w-4" />}
                >
                  Page publique
                  <span className="sr-only"> (nouvel onglet)</span>
                </Button>
              )}
              {supplier.status === 'PENDING' && (
                <>
                  <Button variant="outline" leftIcon={<CircleX className="h-4 w-4" />} onClick={() => onAction('reject')}>
                    Rejeter
                  </Button>
                  <Button leftIcon={<BadgeCheck className="h-4 w-4" />} onClick={() => onAction('approve')}>
                    Approuver
                  </Button>
                </>
              )}
              {supplier.status === 'APPROVED' && (
                <Button variant="danger" leftIcon={<PauseCircle className="h-4 w-4" />} onClick={() => onAction('suspend')}>
                  Suspendre
                </Button>
              )}
              {supplier.status === 'SUSPENDED' && (
                <Button leftIcon={<PlayCircle className="h-4 w-4" />} onClick={() => onAction('reactivate')}>
                  Réactiver
                </Button>
              )}
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
