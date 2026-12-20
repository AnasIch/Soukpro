import { useState } from 'react';
import { Textarea } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { approveSupplier, rejectSupplier } from 'services/supplierService';
import { ConfirmDialog } from './ConfirmDialog';

const MIN_REASON = 10;

/**
 * Approve or reject a supplier request, with the confirmation, the toast
 * and (for a rejection) the required reason. `decision`: { supplier,
 * action: 'approve' | 'reject' } or null; `onClose()`.
 */
export function SupplierDecisionDialog({ decision, onClose }) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  if (!decision) return null;

  const { supplier, action } = decision;
  const reject = action === 'reject';
  const reasonError = reason.trim().length < MIN_REASON ? `Le motif doit contenir au moins ${MIN_REASON} caractères.` : '';

  const close = () => {
    setReason('');
    setTouched(false);
    onClose();
  };

  const confirm = async () => {
    try {
      if (reject) {
        await rejectSupplier(supplier.id, reason.trim());
        toast.info('Demande rejetée', { description: `${supplier.name} a été prévenu du motif.` });
      } else {
        await approveSupplier(supplier.id);
        toast.success('Fournisseur approuvé', { description: `${supplier.name} peut maintenant publier ses produits.` });
      }
      setReason('');
      setTouched(false);
    } catch (error) {
      toast.danger(reject ? 'Rejet impossible' : 'Approbation impossible', { description: error.message });
      throw error;
    }
  };

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && close()}
      tone={reject ? 'danger' : 'primary'}
      title={reject ? `Rejeter la demande de ${supplier.name} ?` : `Approuver ${supplier.name} ?`}
      description={
        reject
          ? 'Le fournisseur recevra ce motif. Il ne pourra pas vendre sur SoukPro.'
          : 'Son compte sera validé et ses produits pourront apparaître dans le catalogue.'
      }
      confirmLabel={reject ? 'Rejeter la demande' : 'Approuver'}
      confirmDisabled={reject && Boolean(reasonError)}
      onConfirm={confirm}
    >
      {reject && (
        <Textarea
          label="Motif du rejet"
          required
          rows={3}
          maxLength={300}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          onBlur={() => setTouched(true)}
          error={touched ? reasonError : ''}
          hint="Par exemple : registre de commerce manquant ou illisible."
          placeholder="Expliquez ce qui manque pour valider la demande"
        />
      )}
    </ConfirmDialog>
  );
}
