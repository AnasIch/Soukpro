import { useState } from 'react';
import { Ban, CircleCheck, CircleX, PackageCheck, PackageOpen, Truck } from 'lucide-react';
import { ConfirmDialog } from 'components/admin/ConfirmDialog';
import { Button, Textarea } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { cn } from 'lib/utils';
import { ORDER_ACTIONS } from 'services/rules';
import { updateMyOrderStatus } from 'services/supplierOrderService';

const MIN_REASON = 5;

/** Icon, short label (table rows) and confirmation of each supplier action (rules: ORDER_ACTIONS). */
export const ORDER_ACTION_UI = {
  accept: { icon: CircleCheck, short: 'Accepter', done: 'Commande acceptée' },
  refuse: { icon: CircleX, short: 'Refuser', done: 'Commande refusée' },
  prepare: { icon: PackageOpen, short: 'Préparer', done: 'Commande en préparation' },
  ship: { icon: Truck, short: 'Expédier', done: 'Commande expédiée' },
  deliver: { icon: PackageCheck, short: 'Livrée', done: 'Commande livrée' },
  cancel: { icon: Ban, short: 'Annuler', done: 'Commande annulée' },
};

const REASON_COPY = {
  refuse: {
    title: (order) => `Refuser la commande ${order.id} ?`,
    description: 'Le commerçant sera prévenu avec votre motif. Une commande refusée ne peut plus être acceptée.',
    placeholder: 'Ex. Rupture de stock sur le thé vert, livraison impossible avant la fin du mois.',
  },
  cancel: {
    title: (order) => `Annuler la commande ${order.id} ?`,
    description: 'Le commerçant sera prévenu avec votre motif. Une commande annulée ne peut plus reprendre.',
    placeholder: 'Ex. Produit endommagé à la préparation, nous ne pouvons pas honorer la commande.',
  },
};

/**
 * The status buttons of one of the supplier's orders (accept, refuse,
 * prepare, ship, deliver, cancel), from `order.actions`.
 * - `compact`: table rows (short labels; cancelling stays in the details)
 * - refusing and cancelling ask for a reason in a dialog
 */
export function OrderStatusActions({ order, compact = false, className }) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);
  const [asking, setAsking] = useState(null);
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);

  const actions = order.actions.filter((action) => !(compact && action === 'cancel'));
  if (!actions.length) return null;

  const run = async (action, why) => {
    try {
      await updateMyOrderStatus(order.id, action, { reason: why });
      toast.success(ORDER_ACTION_UI[action].done, { description: `${order.id} · le commerçant est prévenu.` });
    } catch (error) {
      toast.danger('Action impossible', { description: error.message });
      throw error;
    }
  };

  const start = async (action) => {
    if (ORDER_ACTIONS[action].needsReason) {
      setAsking(action);
      return;
    }
    setBusy(action);
    try {
      await run(action);
    } catch {
      // Reported by the toast.
    } finally {
      setBusy(null);
    }
  };

  const closeDialog = () => {
    setAsking(null);
    setReason('');
    setTouched(false);
  };

  const reasonError = reason.trim().length < MIN_REASON ? `Le motif doit contenir au moins ${MIN_REASON} caractères.` : '';

  return (
    <>
      <div className={cn('flex flex-wrap items-center gap-2', className)}>
        {actions.map((action) => {
          const { icon: Icon, short } = ORDER_ACTION_UI[action];
          const negative = ORDER_ACTIONS[action].needsReason;
          return (
            <Button
              key={action}
              size="sm"
              variant={negative ? (action === 'cancel' ? 'ghost' : 'outline') : 'primary'}
              leftIcon={<Icon className="h-4 w-4" />}
              loading={busy === action}
              disabled={Boolean(busy) && busy !== action}
              aria-label={compact ? `${ORDER_ACTIONS[action].label} : ${order.id}` : undefined}
              className={cn(action === 'cancel' && '!text-danger-700 hover:!bg-danger-50')}
              onClick={() => start(action)}
            >
              {compact ? short : ORDER_ACTIONS[action].label}
            </Button>
          );
        })}
      </div>

      {asking && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && closeDialog()}
          title={REASON_COPY[asking].title(order)}
          description={REASON_COPY[asking].description}
          confirmLabel={asking === 'cancel' ? 'Annuler la commande' : 'Refuser la commande'}
          cancelLabel="Retour"
          confirmDisabled={Boolean(reasonError)}
          onConfirm={async () => {
            await run(asking, reason.trim());
            closeDialog();
          }}
        >
          <Textarea
            label="Motif pour le commerçant"
            required
            rows={3}
            maxLength={300}
            value={reason}
            placeholder={REASON_COPY[asking].placeholder}
            error={touched ? reasonError : undefined}
            onChange={(event) => setReason(event.target.value)}
            onBlur={() => setTouched(true)}
          />
        </ConfirmDialog>
      )}
    </>
  );
}
