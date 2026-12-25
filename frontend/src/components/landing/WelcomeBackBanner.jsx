import { Link } from 'react-router-dom';
import { Reveal } from 'components/motion';
import { Button, ArrowRightIcon } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useCart } from 'context/CartContext';
import { ROLE_AREAS } from 'data/dashboardNavigation';
import { MERCHANT_ROUTES } from 'data/merchantNavigation';
import { ROUTES } from 'data/navigation';
import { SUPPLIER_ROUTES } from 'data/supplierNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { countMyOpenOrders } from 'services/merchantOrderService';
import { countOrdersToHandle } from 'services/supplierOrderService';

const plural = (count, singular, pluralWord = `${singular}s`) => `${count} ${count > 1 ? pluralWord : singular}`;

/** What the signed-in user has waiting: a few words and two links. */
function useWelcome(user) {
  const { lineCount } = useCart();
  const isMerchant = user?.role === 'commercant';
  const isSupplier = user?.role === 'fournisseur' && user.supplierStatus !== 'PENDING';
  const merchantOrders = useServiceQuery(() => (isMerchant ? countMyOpenOrders() : Promise.resolve(null)), [isMerchant]);
  const supplierOrders = useServiceQuery(() => (isSupplier ? countOrdersToHandle() : Promise.resolve(null)), [isSupplier]);

  if (isMerchant) {
    const open = merchantOrders.data ?? 0;
    const parts = [open ? `${plural(open, 'commande')} en cours` : 'Aucune commande en cours', lineCount ? `${plural(lineCount, 'produit')} dans votre panier` : null];
    return {
      text: parts.filter(Boolean).join(' · '),
      primary: lineCount ? { label: 'Voir mon panier', to: ROUTES.cart } : { label: 'Suivre mes commandes', to: MERCHANT_ROUTES.orders },
      secondary: { label: ROLE_AREAS.commercant.label, to: MERCHANT_ROUTES.dashboard },
    };
  }
  if (user?.role === 'fournisseur') {
    const pending = supplierOrders.data ?? 0;
    return {
      text: !isSupplier
        ? 'Votre compte est en cours de validation par SoukPro.'
        : pending
          ? `${plural(pending, 'nouvelle commande', 'nouvelles commandes')} à traiter`
          : 'Aucune nouvelle commande à traiter',
      primary: pending ? { label: 'Traiter les commandes', to: `${SUPPLIER_ROUTES.orders}?statut=en-attente` } : { label: ROLE_AREAS.fournisseur.label, to: SUPPLIER_ROUTES.dashboard },
      secondary: pending ? { label: ROLE_AREAS.fournisseur.label, to: SUPPLIER_ROUTES.dashboard } : null,
    };
  }
  if (user?.role === 'admin') {
    return { text: 'Modération, commandes et statistiques de la marketplace.', primary: { label: ROLE_AREAS.admin.label, to: ROLE_AREAS.admin.to } };
  }
  return null;
}

/** Under the hero, for a signed-in user: a short "welcome back" with what is waiting in its space. */
export function WelcomeBackBanner() {
  const { user } = useAuth();
  const welcome = useWelcome(user);
  if (!user || !welcome) return null;

  return (
    <section aria-labelledby="welcome-back-title" className="border-b border-line bg-primary-50">
      <Reveal className="container-page flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 id="welcome-back-title" className="text-h3 text-content">
            Bon retour, {user.name.split(' ')[0]}
          </h2>
          <p className="mt-0.5 text-small text-content-secondary" aria-live="polite">
            {welcome.text}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {welcome.secondary && (
            <Button as={Link} to={welcome.secondary.to} variant="outline">
              {welcome.secondary.label}
            </Button>
          )}
          <Button as={Link} to={welcome.primary.to} rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
            {welcome.primary.label}
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
