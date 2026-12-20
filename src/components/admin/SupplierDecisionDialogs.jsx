import { useState } from 'react';
import { Textarea } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { approveSupplier, reactivateSupplier, rejectSupplier, suspendSupplier } from 'services/supplierService';
import { ConfirmDialog } from './ConfirmDialog';

const MIN_REASON = 10;

const COPY = {
  approve: {
    tone: 'primary',
    title: (s) => `Approuver ${s.name} ?`,
    description: () => 'Son compte sera validé et ses produits pourront apparaître dans le catalogue.',
    confirm: 'Approuver',
    done: 'Fournisseur approuvé',
    doneDescription: (s) => `${s.name} peut maintenant publier ses produits.`,
    failed: 'Approbation impossible',
    run: (s) => approveSupplier(s.id),
  },
  reject: {
    tone: 'danger',
    title: (s) => `Rejeter la demande de ${s.name} ?`,
    description: () => 'Le fournisseur recevra ce motif. Il ne pourra pas vendre sur SoukPro.',
    confirm: 'Rejeter la demande',
    done: 'Demande rejetée',
    doneDescription: (s) => `${s.name} a été prévenu du motif.`,
    failed: 'Rejet impossible',
    run: (s, reason) => rejectSupplier(s.id, reason),
  },
  suspend: {
    tone: 'danger',
    title: (s) => `Suspendre ${s.name} ?`,
    description: (s) =>
      `Ses ${s.productCount} produits disparaîtront du catalogue public et son compte ne pourra plus se connecter. Ses commandes restent dans l’historique.`,
    confirm: 'Suspendre le fournisseur',
    done: 'Fournisseur suspendu',
    doneDescription: (s) => `Les produits de ${s.name} ne sont plus visibles.`,
    failed: 'Suspension impossible',
    run: (s) => suspendSupplier(s.id),
  },
  reactivate: {
    tone: 'primary',
    title: (s) => `Réactiver ${s.name} ?`,
    description: () => 'Son compte et ses produits redeviendront visibles dans le catalogue.',
    confirm: 'Réactiver le fournisseur',
    done: 'Fournisseur réactivé',
    doneDescription: (s) => `Les produits de ${s.name} sont de nouveau visibles.`,
    failed: 'Réactivation impossible',
    run: (s) => reactivateSupplier(s.id),
  },
};

/**
 * Confirms a decision on a supplier, then shows a toast. `decision`:
 * { supplier, action: 'approve' | 'reject' | 'suspend' | 'reactivate' }
 * or null; a rejection needs a reason (10+ characters). `onClose()`.
 */
export function SupplierDecisionDialog({ decision, onClose }) {
  const toast = useToast();
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  if (!decision) return null;

  const { supplier, action } = decision;
  const copy = COPY[action];
  const reject = action === 'reject';
  const reasonError = reason.trim().length < MIN_REASON ? `Le motif doit contenir au moins ${MIN_REASON} caractères.` : '';

  const reset = () => {
    setReason('');
    setTouched(false);
  };

  const confirm = async () => {
    try {
      await copy.run(supplier, reason.trim());
      (action === 'reject' ? toast.info : toast.success)(copy.done, { description: copy.doneDescription(supplier) });
      reset();
    } catch (error) {
      toast.danger(copy.failed, { description: error.message });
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
      tone={copy.tone}
      title={copy.title(supplier)}
      description={copy.description(supplier)}
      confirmLabel={copy.confirm}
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
