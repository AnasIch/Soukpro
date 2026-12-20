import { useState } from 'react';
import { Textarea } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { approveProduct, rejectProduct } from 'services/productService';
import { ConfirmDialog } from './ConfirmDialog';

const MIN_REASON = 10;

/**
 * Approve or reject a product a supplier submitted. `decision`:
 * { product, action: 'approve' | 'reject' } or null. A rejection needs a
 * reason (10+ characters), sent to the supplier.
 */
export function ProductDecisionDialog({ decision, onClose }) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  if (!decision) return null;

  const { product, action } = decision;
  const reject = action === 'reject';
  const reasonError = reason.trim().length < MIN_REASON ? `Le motif doit contenir au moins ${MIN_REASON} caractères.` : '';

  const reset = () => {
    setReason('');
    setTouched(false);
  };

  const confirm = async () => {
    try {
      if (reject) {
        await rejectProduct(product.id, reason.trim());
        toast.info('Produit refusé', { description: `${product.supplier.name} a reçu le motif.` });
      } else {
        await approveProduct(product.id);
        toast.success('Produit publié', { description: `${product.name} est visible dans le catalogue.` });
      }
      reset();
    } catch (error) {
      toast.danger(reject ? 'Refus impossible' : 'Publication impossible', { description: error.message });
      throw error;
    }
  };

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => {
        if (!open) {
          reset();
          onClose();
        }
      }}
      tone={reject ? 'danger' : 'primary'}
      title={reject ? `Refuser « ${product.name} » ?` : `Publier « ${product.name} » ?`}
      description={
        reject
          ? 'Le produit ne sera pas affiché sur SoukPro. Le fournisseur recevra le motif pour corriger son offre.'
          : product.supplier.status === 'APPROVED'
            ? 'Le produit apparaîtra aussitôt dans le catalogue public.'
            : 'Le produit sera validé, mais restera masqué tant que le fournisseur n’est pas approuvé.'
      }
      confirmLabel={reject ? 'Refuser le produit' : 'Publier le produit'}
      confirmDisabled={reject && Boolean(reasonError)}
      onConfirm={confirm}
    >
      {reject && (
        <Textarea
          label="Motif du refus"
          required
          rows={3}
          maxLength={300}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          onBlur={() => setTouched(true)}
          error={touched ? reasonError : ''}
          hint="Par exemple : photo floue, prix incohérent, description incomplète."
          placeholder="Expliquez au fournisseur ce qu’il doit corriger"
        />
      )}
    </ConfirmDialog>
  );
}
