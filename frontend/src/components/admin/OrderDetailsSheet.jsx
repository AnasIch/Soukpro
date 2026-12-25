import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from 'components/shadcn/sheet';
import { StatusBadge } from 'components/ui';
import { ADMIN_ROUTES } from 'data/adminNavigation';
import { ROUTES } from 'data/navigation';
import { PAYMENT_METHODS } from 'data/payment';
import { REVENUE_STATUSES } from 'data/orderStatuses';
import { formatDateTime, formatPrice, formatQuantity } from 'utils/format';
import { MoneyText } from './MoneyText';

function Detail({ label, children }) {
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-3 py-2.5 text-small">
      <dt className="text-content-secondary">{label}</dt>
      <dd className="min-w-0 break-words text-content">{children || '—'}</dd>
    </div>
  );
}

const linkClass = 'focus-ring rounded-inner font-medium text-primary-700 hover:underline';

/**
 * Order details: parties, lines with frozen prices, status timeline (with
 * the reason of a refusal or cancellation).
 * - `audience`: admin (default: links to the accounts, read-only note) |
 *   supplier (the merchant's contact details) | merchant (the supplier's)
 * Every audience sees the delivery address, the payment method and the
 * merchant's note.
 * - `footer`: actions pinned under the details (the supplier's status buttons)
 */
export function OrderDetailsSheet({ order, open, onOpenChange, audience = 'admin', footer }) {
  const supplierView = audience === 'supplier';
  const merchantView = audience === 'merchant';
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="end" className="gap-0 p-0 sm:max-w-xl">
        {order && (
          <>
            <SheetHeader className="border-b border-border">
              <SheetTitle>Commande {order.id}</SheetTitle>
              <SheetDescription>Passée le {formatDateTime(order.createdAt)}</SheetDescription>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <StatusBadge status={order.status} />
                <MoneyText value={order.total} className="text-h3 font-bold text-content" />
              </div>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              <dl className="divide-y divide-border">
                {merchantView ? (
                  <>
                    <Detail label="Fournisseur">
                      {order.supplier.public ? (
                        <Link to={ROUTES.supplier(order.supplier.id)} className={linkClass}>
                          {order.supplier.name}
                        </Link>
                      ) : order.supplier.deleted ? (
                        `${order.supplier.name} (supprimé)`
                      ) : (
                        order.supplier.name
                      )}
                      {order.supplier.city && <span className="block text-meta text-content-muted">{order.supplier.city}</span>}
                    </Detail>
                    <Detail label="Téléphone">
                      {order.supplier.phone && (
                        <a href={`tel:${order.supplier.phone.replace(/\s/g, '')}`} className={linkClass}>
                          {order.supplier.phone}
                        </a>
                      )}
                    </Detail>
                  </>
                ) : supplierView ? (
                  <>
                    <Detail label="Commerçant">
                      {order.merchant.deleted ? `${order.merchant.businessName} (compte supprimé)` : order.merchant.businessName || order.merchant.name}
                      {!order.merchant.deleted && order.merchant.businessName && (
                        <span className="block text-meta text-content-muted">{order.merchant.name}</span>
                      )}
                    </Detail>
                    <Detail label="Téléphone">
                      {order.merchant.phone && (
                        <a href={`tel:${order.merchant.phone.replace(/\s/g, '')}`} className={linkClass}>
                          {order.merchant.phone}
                        </a>
                      )}
                    </Detail>
                    <Detail label="Email">
                      {order.merchant.email && (
                        <a href={`mailto:${order.merchant.email}`} className={linkClass}>
                          {order.merchant.email}
                        </a>
                      )}
                    </Detail>
                  </>
                ) : (
                  <>
                    <Detail label="Commerçant">
                      {order.merchant.id ? (
                        <Link to={`${ADMIN_ROUTES.users}?compte=${order.merchant.id}`} className={linkClass}>
                          {order.merchant.businessName || order.merchant.name}
                        </Link>
                      ) : (
                        `${order.merchant.businessName} (compte supprimé)`
                      )}
                    </Detail>
                    <Detail label="Fournisseur">
                      {order.supplier.id ? (
                        <Link to={`${ADMIN_ROUTES.suppliers}?fournisseur=${order.supplier.id}`} className={linkClass}>
                          {order.supplier.name}
                        </Link>
                      ) : (
                        `${order.supplier.name} (supprimé)`
                      )}
                    </Detail>
                  </>
                )}
                <Detail label="Livraison">
                  {order.delivery ? (
                    <>
                      {order.delivery.address}
                      <span className="block">{order.delivery.city}</span>
                      {order.delivery.phone && <span className="block text-meta text-content-muted">Tél. {order.delivery.phone}</span>}
                    </>
                  ) : (
                    order.city
                  )}
                </Detail>
                <Detail label="Paiement">{PAYMENT_METHODS[order.payment]?.label}</Detail>
                {order.note && <Detail label="Note du commerçant">{order.note}</Detail>}
                {!merchantView && (
                  <Detail label="Chiffre d’affaires">
                    {REVENUE_STATUSES.includes(order.status) ? 'Compté (commande livrée)' : 'Non compté tant que la commande n’est pas livrée'}
                  </Detail>
                )}
              </dl>

              <section aria-labelledby="order-lines" className="mt-6">
                <h3 id="order-lines" className="text-label text-content">
                  Produits commandés
                </h3>
                <div className="mt-2 overflow-x-auto">
                  <table className="w-full min-w-[26rem] text-small">
                    <caption className="sr-only">Lignes de la commande {order.id}</caption>
                    <thead>
                      <tr className="border-b border-border text-content-secondary">
                        <th scope="col" className="py-2 text-start font-medium">
                          Produit
                        </th>
                        <th scope="col" className="py-2 text-end font-medium">
                          Quantité
                        </th>
                        <th scope="col" className="py-2 text-end font-medium">
                          Prix unitaire
                        </th>
                        <th scope="col" className="py-2 text-end font-medium">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {order.lines.map((line) => (
                        <tr key={line.productId}>
                          <td className="py-2 pe-3 text-content">{line.productName}</td>
                          <td className="whitespace-nowrap py-2 text-end tabular-nums">{formatQuantity({ unit: line.unit }, line.quantity)}</td>
                          <td className="whitespace-nowrap py-2 text-end tabular-nums">{formatPrice(line.unitPrice)}</td>
                          <td className="whitespace-nowrap py-2 text-end font-semibold tabular-nums">
                            {formatPrice(line.lineTotal ?? line.quantity * line.unitPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-line-strong">
                        <th scope="row" colSpan={3} className="py-2.5 text-end font-semibold text-content">
                          Total de la commande
                        </th>
                        <td className="whitespace-nowrap py-2.5 text-end font-bold tabular-nums text-content">{formatPrice(order.total)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
                <p className="mt-1.5 text-meta text-content-muted">Prix figés au moment de la commande.</p>
              </section>

              <section aria-labelledby="order-history" className="mt-6">
                <h3 id="order-history" className="text-label text-content">
                  Suivi
                </h3>
                <ol className="mt-3 flex flex-col">
                  {order.history.map((step, index) => (
                    <li key={`${step.status}-${step.at}`} className="relative flex gap-3 pb-4 last:pb-0">
                      {index < order.history.length - 1 && (
                        <span className="absolute start-[0.3125rem] top-4 h-[calc(100%-0.75rem)] w-px bg-border" aria-hidden="true" />
                      )}
                      <span
                        className={
                          index === order.history.length - 1
                            ? 'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-primary'
                            : 'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-line-strong'
                        }
                        aria-hidden="true"
                      />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge status={step.status} />
                          <time dateTime={step.at} className="text-small text-content-secondary">
                            {formatDateTime(step.at)}
                          </time>
                        </div>
                        {step.reason && <p className="mt-1.5 text-small text-content-secondary">Motif : {step.reason}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <p className="mt-6 rounded-control bg-muted px-4 py-3 text-small text-content-secondary">
                {merchantView
                  ? order.status === 'PENDING'
                    ? 'Le fournisseur doit encore accepter la commande : vous pouvez l’annuler jusque-là. Ensuite, écrivez-lui pour toute modification.'
                    : 'Vous êtes prévenu à chaque étape. Pour une question ou une modification, écrivez au fournisseur.'
                  : supplierView
                    ? 'Le commerçant est prévenu à chaque changement de statut, avec le motif en cas de refus ou d’annulation.'
                    : 'Le fournisseur fait avancer la commande. L’administration la suit sans la modifier.'}
              </p>
            </div>
            {footer && <div className="border-t border-border bg-surface-raised px-6 py-4">{footer}</div>}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
