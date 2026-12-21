// Which account actions the admin UI offers, mirroring the service rules
// (services/rules suspensionBlockReason). The services enforce them again.
import { deletionBlockReason, suspensionBlockReason } from 'services/rules';

/** Can `actor` suspend `user` now? (active, not an admin, not themself; a supplier must be approved) */
export function canSuspend(actor, user) {
  if (user.status !== 'ACTIVE' || suspensionBlockReason(actor, user)) return false;
  return user.role !== 'fournisseur' || user.supplierStatus === 'APPROVED';
}

export const canReactivate = (user) => user.status === 'SUSPENDED';

/** Why the account cannot be suspended, for the details panel ('' when it can, or is suspended). */
export function suspendHint(actor, user) {
  if (user.status === 'SUSPENDED') return '';
  const reason = suspensionBlockReason(actor, user);
  if (reason) return reason;
  if (user.role === 'fournisseur' && user.supplierStatus !== 'APPROVED') {
    return 'Ce fournisseur n’est pas encore approuvé : traitez sa demande depuis « Demandes fournisseurs ».';
  }
  return '';
}

/** Can `actor` delete `user`? (not an admin, not themself) */
export const canDelete = (actor, user) => !deletionBlockReason(actor, user);
