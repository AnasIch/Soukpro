import { Link } from 'react-router-dom';
import { CartSupplierGroup } from 'components/cart/CartSupplierGroup';
import { Breadcrumbs, Button, CartIcon, EmptyState, InfoIcon, Skeleton, AlertTriangleIcon, ArrowRightIcon, XIcon } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useCart } from 'context/CartContext';
import { AUTH_ROUTES } from 'data/auth';
import { ROLE_AREAS } from 'data/dashboardNavigation';
import { ROUTES } from 'data/navigation';
import { useCartPreview } from 'hooks/useCartPreview';
import { formatPrice } from 'utils/format';

const plural = (count, word) => `${count} ${word}${count > 1 ? 's' : ''}`;

/** Totals and the way to the checkout: sign in first, merchants only. */
function CartSummary({ preview }) {
  const { user } = useAuth();
  const blocked = preview.issueCount > 0 || preview.orderCount === 0;
  let action;
  if (!user) {
    action = (
      <>
        <Button as={Link} to={AUTH_ROUTES.login} state={{ from: ROUTES.checkout }} size="lg" fullWidth>
          Se connecter pour commander
        </Button>
        <p className="text-center text-small text-content-secondary">
          Pas encore de compte ?{' '}
          <Link to={ROUTES.registerMerchant} className="focus-ring rounded-sm font-semibold text-primary-700 hover:text-primary-800">
            Créer un compte commerçant
          </Link>
        </p>
      </>
    );
  } else if (user.role !== 'commercant') {
    action = (
      <p className="flex items-start gap-2 rounded-control bg-surface-muted px-3 py-2.5 text-small text-content-secondary">
        <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Seuls les comptes commerçants peuvent commander. Vous êtes connecté en tant que {ROLE_AREAS[user.role]?.label.replace('Espace ', '') ?? user.role}.
      </p>
    );
  } else {
    action = (
      <Button as={blocked ? 'button' : Link} to={blocked ? undefined : ROUTES.checkout} disabled={blocked} size="lg" fullWidth rightIcon={<ArrowRightIcon className="h-5 w-5" />}>
        Passer la commande
      </Button>
    );
  }

  return (
    <section aria-labelledby="cart-summary-title" className="flex flex-col gap-4 rounded-card border border-line bg-surface-raised p-5 shadow-card lg:sticky lg:top-24">
      <h2 id="cart-summary-title" className="text-h3 text-content">
        Récapitulatif
      </h2>
      <dl className="flex flex-col gap-2 text-small">
        {preview.groups.map((group) => (
          <div key={group.supplier.id} className="flex justify-between gap-3">
            <dt className="min-w-0 truncate text-content-secondary">{group.supplier.name}</dt>
            <dd className="shrink-0 tabular-nums text-content">{formatPrice(group.total)}</dd>
          </div>
        ))}
        <div className="mt-2 flex items-baseline justify-between gap-3 border-t border-line pt-3">
          <dt className="text-label text-content">Total HT</dt>
          <dd className="text-h3 font-bold tabular-nums text-content">{formatPrice(preview.total)}</dd>
        </div>
      </dl>
      {preview.orderCount > 1 && (
        <p className="text-small text-content-secondary">
          Votre panier donnera {plural(preview.orderCount, 'commande')}, une par fournisseur : chacun l’accepte et la livre de son côté.
        </p>
      )}
      {preview.issueCount > 0 && (
        <p role="status" className="flex items-start gap-2 rounded-control bg-danger-50 px-3 py-2.5 text-small text-danger-700">
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {preview.issueCount > 1 ? `${preview.issueCount} lignes doivent être corrigées` : 'Une ligne doit être corrigée'} avant de commander.
        </p>
      )}
      {action}
      <p className="text-meta text-content-muted">Paiement à la livraison ou par virement. Prix hors taxes, au tarif du jour.</p>
    </section>
  );
}

/** /panier: the cart, grouped by supplier, open to visitors. */
export default function CartPage() {
  const { setQuantity, removeItem, removeItems, quantityOf, lineCount } = useCart();
  const { data: preview, loading, error, reload } = useCartPreview();

  let body;
  if (lineCount === 0) {
    body = (
      <EmptyState
        size="lg"
        icon={<CartIcon className="h-6 w-6" />}
        title="Votre panier est vide"
        description="Parcourez le catalogue et ajoutez les produits de vos fournisseurs."
        action={
          <Button as={Link} to={ROUTES.catalogue}>
            Voir le catalogue
          </Button>
        }
        className="rounded-card border border-line bg-surface-raised"
      />
    );
  } else if (error && !preview) {
    body = (
      <EmptyState
        tone="danger"
        title="Le panier n’a pas pu être chargé"
        description={error.message}
        action={
          <Button variant="outline" onClick={reload}>
            Réessayer
          </Button>
        }
        className="rounded-card border border-line bg-surface-raised"
      />
    );
  } else if (loading || !preview) {
    body = (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Skeleton className="h-72 rounded-card" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    );
  } else {
    body = (
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-5">
          {preview.missing.length > 0 && (
            <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-danger-100 bg-danger-50 px-5 py-4 text-small text-danger-700">
              <span className="flex items-center gap-2">
                <AlertTriangleIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {preview.missing.length > 1 ? `${preview.missing.length} produits ont été retirés` : 'Un produit a été retiré'} du catalogue depuis votre visite.
              </span>
              <Button variant="outline" size="sm" leftIcon={<XIcon className="h-4 w-4" />} onClick={() => removeItems(preview.missing.map((line) => line.productId))}>
                Retirer du panier
              </Button>
            </div>
          )}
          {preview.groups.map((group) => (
            <CartSupplierGroup key={group.supplier.id} group={group} quantityOf={quantityOf} onQuantityChange={setQuantity} onRemove={removeItem} />
          ))}
          <Link to={ROUTES.catalogue} className="focus-ring self-start rounded-sm text-small font-semibold text-primary-700 hover:text-primary-800">
            Continuer mes achats
          </Link>
        </div>
        <CartSummary preview={preview} />
      </div>
    );
  }

  return (
    <>
      <title>Panier · SoukPro</title>
      <div className="border-b border-line bg-surface-raised">
        <div className="container-page py-4">
          <Breadcrumbs items={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Panier' }]} />
        </div>
      </div>
      <div className="container-page py-8 lg:py-12">
        <h1 className="text-h1 text-content">Panier</h1>
        <p className="mt-1 text-body text-content-secondary">
          {lineCount ? `${plural(lineCount, 'produit')} · une commande par fournisseur` : 'Aucun produit pour le moment.'}
        </p>
        <div className="mt-6">{body}</div>
      </div>
    </>
  );
}
