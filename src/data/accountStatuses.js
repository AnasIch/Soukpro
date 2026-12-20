import { BadgeCheck, CircleCheck, CircleX, Clock, PauseCircle, ShieldCheck, Store, Truck } from 'lucide-react';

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

/** Account roles, as shown in the admin (keys = user.role). */
export const USER_ROLES = {
  admin: { label: 'Administrateur', plural: 'Administrateurs', variant: 'primary', Icon: ShieldCheck },
  commercant: { label: 'Commerçant', plural: 'Commerçants', variant: 'info', Icon: Store },
  fournisseur: { label: 'Fournisseur', plural: 'Fournisseurs', variant: 'accent', Icon: Truck },
};

export const USER_ROLE_ORDER = ['commercant', 'fournisseur', 'admin'];
