import { useToast } from 'context/ToastContext';
import { reactivateUser, suspendUser } from 'services/userService';
import { ConfirmDialog } from './ConfirmDialog';

const COPY = {
  suspend: {
    title: (user) => `Suspendre le compte de ${user.name} ?`,
    description: (user) =>
      user.role === 'fournisseur'
        ? `${user.businessName} ne pourra plus se connecter et ses produits disparaîtront du catalogue public.`
        : `${user.businessName || user.name} ne pourra plus se connecter ni passer commande. Vous pourrez réactiver le compte à tout moment.`,
    confirm: 'Suspendre le compte',
    done: 'Compte suspendu',
    failed: 'Suspension impossible',
  },
  reactivate: {
    title: (user) => `Réactiver le compte de ${user.name} ?`,
    description: (user) =>
      user.role === 'fournisseur'
        ? `${user.businessName} pourra de nouveau se connecter et ses produits reviendront dans le catalogue.`
        : `${user.businessName || user.name} pourra de nouveau se connecter et passer commande.`,
    confirm: 'Réactiver le compte',
    done: 'Compte réactivé',
    failed: 'Réactivation impossible',
  },
};

/** Suspend or reactivate an account. `pending`: { user, action: 'suspend' | 'reactivate' } or null. */
export function AccountStatusDialog({ pending, onClose }) {
  const toast = useToast();
  if (!pending) return null;
  const { user, action } = pending;
  const copy = COPY[action];

  const confirm = async () => {
    try {
      await (action === 'suspend' ? suspendUser(user.id) : reactivateUser(user.id));
      toast.success(copy.done, { description: user.businessName || user.name });
    } catch (error) {
      toast.danger(copy.failed, { description: error.message });
      throw error;
    }
  };

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      tone={action === 'suspend' ? 'danger' : 'primary'}
      title={copy.title(user)}
      description={copy.description(user)}
      confirmLabel={copy.confirm}
      onConfirm={confirm}
    />
  );
}
