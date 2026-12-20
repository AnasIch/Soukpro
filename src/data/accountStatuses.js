import { BadgeCheck, CircleCheck, CircleX, Clock, PauseCircle } from 'lucide-react';

// Account statuses shown by <StatusBadge kind="supplier" | "user" />. Keys
// mirror the future API enum values.

/** Supplier registration: PENDING → APPROVED | REJECTED; APPROVED ⇄ SUSPENDED. */
export const SUPPLIER_STATUSES = {
  PENDING: { label: 'En attente', variant: 'warning', Icon: Clock },
  APPROVED: { label: 'Approuvé', variant: 'success', Icon: BadgeCheck },
  REJECTED: { label: 'Rejeté', variant: 'danger', Icon: CircleX },
  SUSPENDED: { label: 'Suspendu', variant: 'neutral', Icon: PauseCircle },
};

export const SUPPLIER_STATUS_ORDER = ['PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'];

/** Any account (merchant, supplier, admin): can it sign in and act? */
export const USER_STATUSES = {
  ACTIVE: { label: 'Actif', variant: 'success', Icon: CircleCheck },
  SUSPENDED: { label: 'Suspendu', variant: 'neutral', Icon: PauseCircle },
};

export const USER_STATUS_ORDER = ['ACTIVE', 'SUSPENDED'];
