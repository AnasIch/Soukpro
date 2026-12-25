import { Link, Navigate, useLocation } from 'react-router-dom';
import { Reveal } from 'components/motion';
import { Button, CheckCircleIcon } from 'components/ui';
import { MERCHANT_ROUTES } from 'data/merchantNavigation';
import { ROUTES } from 'data/navigation';
import { PAYMENT_METHODS } from 'data/payment';
import { formatPrice } from 'utils/format';

/** /panier/commande-envoyee: the orders just placed (passed in the navigation state by the checkout). */
export default function OrderPlacedPage() {
  const { state } = useLocation();
  const orders = state?.orders;
  if (!orders?.length) return <Navigate to={ROUTES.cart} replace />;
  const several = orders.length > 1;

  return (
    <div className="container-page flex justify-center py-section">
      <title>Commande envoyée · SoukPro</title>
      <Reveal scale className="w-full max-w-xl">
        <div className="rounded-card border border-line bg-surface-raised p-6 text-center shadow-card sm:p-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-700 ring-8 ring-success-50/50">
            <CheckCircleIcon className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-h2 text-content">{several ? `${orders.length} commandes envoyées` : 'Commande envoyée'}</h1>
          <p className="mt-2 text-body text-content-secondary">
            {several ? 'Chaque fournisseur a reçu sa commande' : 'Le fournisseur a reçu votre commande'} et vous répond rapidement. Vous serez notifié à chaque étape.
          </p>

          <ul className="mt-6 flex flex-col gap-2 text-start">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  to={MERCHANT_ROUTES.order(order.id)}
                  className="focus-ring flex items-center justify-between gap-4 rounded-control border border-line px-4 py-3 transition-colors duration-fast hover:bg-surface-muted"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-label text-content">{order.supplierName}</span>
                    <span className="block text-small text-content-secondary">
                      {order.id} · {order.lineCount} produit{order.lineCount > 1 ? 's' : ''}
                    </span>
                  </span>
                  <span className="shrink-0 text-body font-bold tabular-nums text-content">{formatPrice(order.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
          {several && (
            <p className="mt-3 flex justify-between text-small text-content-secondary">
              <span>Total HT</span>
              <span className="font-semibold tabular-nums text-content">{formatPrice(state.total)}</span>
            </p>
          )}
          {PAYMENT_METHODS[state.payment] && (
            <p className="mt-4 rounded-control bg-surface-muted px-4 py-3 text-start text-small text-content-secondary">
              <span className="font-semibold text-content">{PAYMENT_METHODS[state.payment].label}</span> : {PAYMENT_METHODS[state.payment].description}
            </p>
          )}

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button as={Link} to={MERCHANT_ROUTES.orders}>
              Suivre mes commandes
            </Button>
            <Button as={Link} to={ROUTES.catalogue} variant="outline">
              Continuer mes achats
            </Button>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
