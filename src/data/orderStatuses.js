import { Ban, CircleCheck, CircleX, Clock, PackageCheck, PackageOpen, Truck } from 'lucide-react';

// Order lifecycle. Each checkout creates one order per supplier; each of
// those orders moves through these statuses on its own. Keys mirror the
// future API enum values. Used by <StatusBadge status="…" />.
//   PENDING → ACCEPTED → PREPARING → SHIPPED → DELIVERED
//   PENDING → REFUSED (by the supplier) · any open status → CANCELLED
export const ORDER_STATUSES = {
  PENDING: { label: 'En attente', variant: 'warning', Icon: Clock },
  ACCEPTED: { label: 'Acceptée', variant: 'info', Icon: CircleCheck },
  PREPARING: { label: 'En préparation', variant: 'primary', Icon: PackageOpen },
  SHIPPED: { label: 'Expédiée', variant: 'accent', Icon: Truck },
  DELIVERED: { label: 'Livrée', variant: 'success', Icon: PackageCheck },
  REFUSED: { label: 'Refusée', variant: 'danger', Icon: CircleX },
  CANCELLED: { label: 'Annulée', variant: 'neutral', Icon: Ban },
};

export const ORDER_STATUS_ORDER = ['PENDING', 'ACCEPTED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'REFUSED', 'CANCELLED'];
