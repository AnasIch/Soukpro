import { Link } from 'react-router-dom';
import { ExternalLink, PauseCircle, PlayCircle, Trash2 } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from 'components/shadcn/sheet';
import { Button, StatusBadge } from 'components/ui';
import { ADMIN_ROUTES } from 'data/adminNavigation';
import { formatDate, formatDateTime, formatNumber } from 'utils/format';
import { canDelete, canReactivate, canSuspend, suspendHint } from './accountActions';
import { RoleBadge } from './RoleBadge';
import { UserAvatar } from './UserAvatar';

function Detail({ label, children }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5 text-small">
      <dt className="text-content-secondary">{label}</dt>
      <dd className="min-w-0 break-words text-content">{children || '—'}</dd>
    </div>
  );
}

/**
 * Account details in a side panel: contact, business, registration,
 * history, and the suspend / reactivate action. `user` stays live (it
 * comes from the page's data); `onAction(action)` opens the confirmation.
 */
export function UserDetailsSheet({ user, actor, open, onOpenChange, onAction }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="end" className="gap-0 p-0 sm:max-w-md">
        {user && (
          <>
            <SheetHeader className="border-b border-border">
              <div className="flex items-center gap-4">
                <UserAvatar name={user.name} size="lg" />
                <div className="min-w-0">
                  <SheetTitle className="truncate">{user.name}</SheetTitle>
                  <SheetDescription className="truncate">{user.email}</SheetDescription>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <RoleBadge role={user.role} />
                <StatusBadge kind="user" status={user.status} />
                {user.supplierStatus && user.supplierStatus !== 'APPROVED' && user.supplierStatus !== 'SUSPENDED' && (
                  <StatusBadge kind="supplier" status={user.supplierStatus} />
                )}
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              <section aria-labelledby="user-contact">
                <h3 id="user-contact" className="text-label text-content">
                  Coordonnées
                </h3>
                <dl className="mt-1 divide-y divide-border">
                  <Detail label="Email">{user.email}</Detail>
                  <Detail label="Téléphone">{user.phone}</Detail>
                  <Detail label="Ville">{user.city}</Detail>
                </dl>
              </section>

              <section aria-labelledby="user-business" className="mt-6">
                <h3 id="user-business" className="text-label text-content">
                  {user.role === 'admin' ? 'Compte' : 'Activité'}
                </h3>
                <dl className="mt-1 divide-y divide-border">
                  {user.role !== 'admin' && (
                    <Detail label={user.role === 'fournisseur' ? 'Entreprise' : 'Commerce'}>{user.businessName}</Detail>
                  )}
                  {user.businessType && <Detail label="Type de commerce">{user.businessType}</Detail>}
                  <Detail label="Inscrit le">{formatDate(user.createdAt)}</Detail>
                  {user.role === 'commercant' && <Detail label="Commandes">{formatNumber(user.orderCount)}</Detail>}
                  {user.role === 'fournisseur' && (
                    <Detail label="Fiche fournisseur">
                      <Link
                        to={`${ADMIN_ROUTES.suppliers}?fournisseur=${user.supplierId}`}
                        className="focus-ring inline-flex items-center gap-1 rounded-inner font-medium text-primary-700 hover:underline"
                      >
                        Voir la demande et le statut
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </Detail>
                  )}
                </dl>
              </section>

              {user.history?.length > 0 && (
                <section aria-labelledby="user-history" className="mt-6">
                  <h3 id="user-history" className="text-label text-content">
                    Historique
                  </h3>
                  <ol className="mt-2 flex flex-col gap-2">
                    {[...user.history].reverse().map((step) => (
                      <li key={step.at} className="flex items-center justify-between gap-3 text-small">
                        <StatusBadge kind="user" status={step.status} />
                        <time dateTime={step.at} className="text-content-secondary">
                          {formatDateTime(step.at)}
                        </time>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {suspendHint(actor, user) && (
                <p className="mt-6 rounded-control bg-muted px-4 py-3 text-small text-content-secondary">{suspendHint(actor, user)}</p>
              )}
            </div>

            {(canSuspend(actor, user) || canReactivate(user) || canDelete(actor, user)) && (
              <SheetFooter className="flex-wrap gap-2 border-t border-border sm:justify-between">
                {canDelete(actor, user) && (
                  <Button variant="ghost" className="!text-danger-700 hover:!bg-danger-50" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => onAction('delete')}>
                    Supprimer
                  </Button>
                )}
                {canSuspend(actor, user) && (
                  <Button variant="danger" leftIcon={<PauseCircle className="h-4 w-4" />} onClick={() => onAction('suspend')}>
                    Suspendre le compte
                  </Button>
                )}
                {canReactivate(user) && (
                  <Button leftIcon={<PlayCircle className="h-4 w-4" />} onClick={() => onAction('reactivate')}>
                    Réactiver le compte
                  </Button>
                )}
              </SheetFooter>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
