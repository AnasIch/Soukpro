import { CircleCheck, CircleX, Clock, PackageCheck, PackageOpen, Truck } from 'lucide-react';

// Order lifecycle. Each checkout creates one order per supplier; each of
// those orders moves through these statuses on its own. Keys mirror the
// future API enum values. Used by <StatusBadge status="…" />.
export const ORDER_STATUSES = {
  PENDING: { label: 'En attente', variant: 'warning', Icon: Clock },
  CONFIRMED: { label: 'Confirmée', variant: 'info', Icon: CircleCheck },
  PREPARING: { label: 'En préparation', variant: 'primary', Icon: PackageOpen },
  SHIPPED: { label: 'Expédiée', variant: 'accent', Icon: Truck },
  DELIVERED: { label: 'Livrée', variant: 'success', Icon: PackageCheck },
  CANCELLED: { label: 'Annulée', variant: 'danger', Icon: CircleX },
};

export const ORDER_STATUS_ORDER = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
