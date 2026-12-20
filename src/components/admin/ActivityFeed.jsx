import { Link } from 'react-router-dom';
import { BadgeCheck, CircleX, PackageCheck, PackagePlus, PackageX, PauseCircle, PlayCircle, Receipt, Store, UserPlus, XCircle } from 'lucide-react';
import { Button, Card, EmptyState, Skeleton } from 'components/ui';
import { cn } from 'lib/utils';
import { formatDateTime, formatRelativeTime } from 'utils/format';

const TYPES = {
  order: { icon: Receipt, tone: 'bg-primary-50 text-primary-700' },
  'order-delivered': { icon: PackageCheck, tone: 'bg-success-50 text-success-700' },
  'order-closed': { icon: XCircle, tone: 'bg-muted text-content-secondary' },
  merchant: { icon: UserPlus, tone: 'bg-info-50 text-info-700' },
  'supplier-request': { icon: Store, tone: 'bg-accent-100 text-accent-800' },
  'supplier-approved': { icon: BadgeCheck, tone: 'bg-success-50 text-success-700' },
  'supplier-rejected': { icon: CircleX, tone: 'bg-danger-50 text-danger-700' },
  'supplier-suspended': { icon: PauseCircle, tone: 'bg-muted text-content-secondary' },
  'supplier-reactivated': { icon: PlayCircle, tone: 'bg-success-50 text-success-700' },
  'account-suspended': { icon: PauseCircle, tone: 'bg-muted text-content-secondary' },
  'account-reactivated': { icon: PlayCircle, tone: 'bg-success-50 text-success-700' },
  'product-submitted': { icon: PackagePlus, tone: 'bg-accent-100 text-accent-800' },
  'product-approved': { icon: PackageCheck, tone: 'bg-success-50 text-success-700' },
  'product-rejected': { icon: PackageX, tone: 'bg-danger-50 text-danger-700' },
};

/** Recent platform events (from services/statistics recentActivity), newest first. */
export function ActivityFeed({ events, loading, error, onRetry }) {
  let body;
  if (loading) {
    body = (
      <ul className="flex flex-col gap-4" aria-busy="true">
        {[0, 1, 2, 3].map((key) => (
          <li key={key} className="flex gap-3">
            <Skeleton variant="circle" className="h-9 w-9 shrink-0" />
            <div className="flex-1">
              <Skeleton variant="text" className="w-2/3" />
              <Skeleton variant="text" className="mt-2 w-1/3" />
            </div>
          </li>
        ))}
      </ul>
    );
  } else if (error) {
    body = (
      <EmptyState
        tone="danger"
        title="Impossible de charger l’activité"
        description={error.message}
        action={<Button variant="outline" size="sm" onClick={onRetry}>Réessayer</Button>}
      />
    );
  } else if (!events?.length) {
    body = <EmptyState title="Pas encore d’activité" description="Commandes, inscriptions et décisions apparaîtront ici." />;
  } else {
    body = (
      <ol className="flex flex-col">
        {events.map((event, index) => {
          const { icon: Icon, tone } = TYPES[event.type] ?? TYPES.order;
          return (
            <li key={event.id} className="relative flex gap-3 pb-4 last:pb-0">
              {index < events.length - 1 && <span className="absolute start-[1.125rem] top-10 h-[calc(100%-2.75rem)] w-px bg-border" aria-hidden="true" />}
              <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', tone)} aria-hidden="true">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1 pt-0.5">
                <Link to={event.to} className="focus-ring rounded-inner text-small font-semibold text-content hover:text-primary-700 hover:underline">
                  {event.title}
                </Link>
                <p className="truncate text-small text-content-secondary">{event.detail}</p>
                <time dateTime={event.at} title={formatDateTime(event.at)} className="text-meta text-content-muted">
                  {formatRelativeTime(event.at)}
                </time>
              </div>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <Card as="section" aria-labelledby="activity-title" className="flex flex-col gap-4">
      <div>
        <h2 id="activity-title" className="text-h3 text-content">
          Activité récente
        </h2>
        <p className="mt-0.5 text-small text-content-secondary">Commandes, inscriptions et décisions sur la plateforme.</p>
      </div>
      {body}
    </Card>
  );
}
