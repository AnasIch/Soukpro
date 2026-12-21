import { useToast } from 'context/ToastContext';
import { deleteUser, reactivateUser, suspendUser } from 'services/userService';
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
  delete: {
    title: (user) => `Supprimer définitivement le compte de ${user.name} ?`,
    description: (user) =>
      user.role === 'fournisseur'
        ? `Le compte, la fiche fournisseur de ${user.businessName} et tous ses produits seront supprimés. Ses commandes restent dans l’historique. Cette action est irréversible.`
        : `Le compte de ${user.businessName || user.name} sera supprimé. Ses commandes restent dans l’historique. Cette action est irréversible : pour bloquer temporairement l’accès, suspendez plutôt le compte.`,
    confirm: 'Supprimer le compte',
    done: 'Compte supprimé',
    failed: 'Suppression impossible',
  },
};

const ACTIONS = { suspend: suspendUser, reactivate: reactivateUser, delete: deleteUser };

/**
 * Suspend, reactivate or delete an account, after confirmation.
 * `pending`: { user, action: 'suspend' | 'reactivate' | 'delete' } or null;
 * `onDone(action, user)` runs after a success (e.g. close the details).
 */
export function AccountStatusDialog({ pending, onClose, onDone }) {
  const toast = useToast();
  if (!pending) return null;
  const { user, action } = pending;
  const copy = COPY[action];

  const confirm = async () => {
    try {
      await ACTIONS[action](user.id);
      toast.success(copy.done, { description: user.businessName || user.name });
      onDone?.(action, user);
    } catch (error) {
      toast.danger(copy.failed, { description: error.message });
      throw error;
    }
  };

  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      tone={action === 'reactivate' ? 'primary' : 'danger'}
      title={copy.title(user)}
      description={copy.description(user)}
      confirmLabel={copy.confirm}
      onConfirm={confirm}
    />
  );
}
