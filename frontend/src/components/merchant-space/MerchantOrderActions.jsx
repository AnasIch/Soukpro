import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ban, MessagesSquare, RotateCcw } from 'lucide-react';
import { ConfirmDialog } from 'components/admin/ConfirmDialog';
import { Button, Textarea } from 'components/ui';
import { useCart } from 'context/CartContext';
import { useToast } from 'context/ToastContext';
import { MERCHANT_ROUTES } from 'data/merchantNavigation';
import { ROUTES } from 'data/navigation';
import { cancelMyOrder, getReorderItems } from 'services/merchantOrderService';
import { ORDER_NOTE_MAX } from 'services/rules';

/**
 * "Commander à nouveau": the order's products still on sale go to the cart
 * (at today's prices, at least their current minimum), then the cart opens.
 * Returns the handler and whether it is running.
 */
export function useReorder() {
  const { addItems } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const reorder = async (order) => {
    setBusy(true);
    try {
      const { items, skipped } = await getReorderItems(order.id);
      if (!items.length) {
        toast.danger('Rien à recommander', { description: 'Aucun produit de cette commande n’est encore en vente.' });
        return;
      }
      addItems(items);
      toast.success('Produits ajoutés au panier', {
        description: skipped.length
          ? `${items.length} ajouté${items.length > 1 ? 's' : ''} au tarif du jour. Non disponible${skipped.length > 1 ? 's' : ''} : ${skipped.map((item) => item.name).join(', ')}.`
          : `${items.length} produit${items.length > 1 ? 's' : ''} au tarif du jour.`,
      });
      navigate(ROUTES.cart);
    } catch (error) {
      toast.danger('Action impossible', { description: error.message });
    } finally {
      setBusy(false);
    }
  };

  return { reorder, busy };
}

/** The buttons under an order's details, for the merchant: cancel while pending, order again, write to the supplier. */
export function MerchantOrderActions({ order }) {
  const toast = useToast();
  const { reorder, busy } = useReorder();
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState('');

  const close = () => {
    setAsking(false);
    setReason('');
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" leftIcon={<RotateCcw className="h-4 w-4" />} loading={busy} onClick={() => reorder(order)}>
          Commander à nouveau
        </Button>
        {order.canCancel && (
          <Button size="sm" variant="ghost" leftIcon={<Ban className="h-4 w-4" />} className="!text-danger-700 hover:!bg-danger-50" onClick={() => setAsking(true)}>
            Annuler la commande
          </Button>
        )}
      </div>
      <Button as={Link} to={`${MERCHANT_ROUTES.messages}?commande=${order.id}`} variant="ghost" size="sm" leftIcon={<MessagesSquare className="h-4 w-4" />} className="self-start">
        {order.supplier.deleted ? 'Voir la conversation' : 'Écrire au fournisseur'}
      </Button>

      {asking && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && close()}
          title={`Annuler la commande ${order.id} ?`}
          description={`${order.supplier.name} n’a pas encore répondu : la commande est annulée tout de suite et le fournisseur est prévenu.`}
          confirmLabel="Annuler la commande"
          cancelLabel="Retour"
          onConfirm={async () => {
            try {
              await cancelMyOrder(order.id, { reason: reason.trim() });
              toast.success('Commande annulée', { description: `${order.id} · le fournisseur est prévenu.` });
              close();
            } catch (error) {
              toast.danger('Annulation impossible', { description: error.message });
              throw error;
            }
          }}
        >
          <Textarea
            label="Motif (facultatif)"
            rows={3}
            maxLength={ORDER_NOTE_MAX}
            value={reason}
            placeholder="Ex. Commande en double, j’ai trouvé un autre fournisseur plus proche."
            onChange={(event) => setReason(event.target.value)}
          />
        </ConfirmDialog>
      )}
    </div>
  );
}
