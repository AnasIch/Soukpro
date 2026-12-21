import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, CircleX, Inbox } from 'lucide-react';
import { Button, Card, EmptyState, Skeleton } from 'components/ui';
import { ADMIN_ROUTES } from 'data/adminNavigation';
import { formatRelativeTime } from 'utils/format';
import { SupplierDecisionDialog } from './SupplierDecisionDialogs';

/**
 * Dashboard widget: supplier requests waiting for a decision, with working
 * Approuver / Rejeter buttons. `suppliers`: PENDING suppliers, oldest first.
 */
export function PendingRequestsCard({ suppliers, loading, error, onRetry, limit = 4 }) {
  const [decision, setDecision] = useState(null);
  const shown = suppliers?.slice(0, limit) ?? [];

  let body;
  if (loading) {
    body = (
      <ul className="flex flex-col gap-3" aria-busy="true">
        {[0, 1].map((key) => (
          <li key={key} className="rounded-control border border-border p-4">
            <Skeleton variant="text" className="w-1/2" />
            <Skeleton variant="text" className="mt-2 w-3/4" />
          </li>
        ))}
      </ul>
    );
  } else if (error) {
    body = (
      <EmptyState
        tone="danger"
        title="Impossible de charger les demandes"
        description={error.message}
        action={<Button variant="outline" size="sm" onClick={onRetry}>Réessayer</Button>}
      />
    );
  } else if (!shown.length) {
    body = (
      <EmptyState
        icon={<Inbox />}
        title="Aucune demande en attente"
        description="Les nouvelles inscriptions de fournisseurs apparaîtront ici."
      />
    );
  } else {
    body = (
      <ul className="flex flex-col gap-3">
        {shown.map((supplier) => (
          <li key={supplier.id} className="rounded-control border border-border p-4">
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
              <Link
                to={`${ADMIN_ROUTES.suppliers}?fournisseur=${supplier.id}`}
                className="focus-ring rounded-inner text-label text-content hover:text-primary-700 hover:underline"
              >
                {supplier.name}
              </Link>
              <span className="text-meta text-content-muted">{formatRelativeTime(supplier.createdAt)}</span>
            </div>
            <p className="mt-1 text-small text-content-secondary">
              {[supplier.city, supplier.businessCategoryName, supplier.contactName].filter(Boolean).join(', ')}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" leftIcon={<BadgeCheck className="h-4 w-4" />} onClick={() => setDecision({ supplier, action: 'approve' })}>
                Approuver
              </Button>
              <Button
                size="sm"
                variant="outline"
                leftIcon={<CircleX className="h-4 w-4" />}
                onClick={() => setDecision({ supplier, action: 'reject' })}
              >
                Rejeter
              </Button>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Card as="section" aria-labelledby="pending-requests-title" className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="pending-requests-title" className="text-h3 text-content">
            Demandes fournisseurs
          </h2>
          <p className="mt-0.5 text-small text-content-secondary">
            {suppliers?.length
              ? `${suppliers.length} en attente de validation`
              : 'Inscriptions à valider'}
          </p>
        </div>
        {suppliers?.length > limit && (
          <Button as={Link} to={`${ADMIN_ROUTES.suppliers}?statut=PENDING`} variant="ghost" size="sm">
            Tout voir
          </Button>
        )}
      </div>
      {body}
      <SupplierDecisionDialog decision={decision} onClose={() => setDecision(null)} />
    </Card>
  );
}
