import { supplierArea } from 'data/supplierNavigation';
import { DashboardLayout } from './DashboardLayout';

/** Supplier space shell. Rendered behind <RequireRole role="fournisseur">. */
export function SupplierLayout() {
  // The "commandes à traiter" badge arrives with the supplier services (phase 2).
  return <DashboardLayout area={supplierArea} />;
}
