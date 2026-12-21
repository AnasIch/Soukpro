import { CircleCheck, CircleX, Clock } from 'lucide-react';

// Product moderation, shown by <StatusBadge kind="product" />. A product a
// supplier submits is PENDING until an admin approves it (PUBLISHED) or
// rejects it with a reason (REJECTED). Only PUBLISHED products of APPROVED
// suppliers appear on the public site (services/rules isProductPublic).
export const PRODUCT_STATUSES = {
  PENDING: { label: 'À valider', variant: 'warning', Icon: Clock },
  PUBLISHED: { label: 'Publié', variant: 'success', Icon: CircleCheck },
  REJECTED: { label: 'Refusé', variant: 'danger', Icon: CircleX },
};

export const PRODUCT_STATUS_ORDER = ['PENDING', 'PUBLISHED', 'REJECTED'];

/** The same statuses as the supplier reads them in its space. */
export const SUPPLIER_PRODUCT_LABELS = {
  PENDING: 'En attente de validation',
  PUBLISHED: 'Publié',
  REJECTED: 'Refusé',
};
