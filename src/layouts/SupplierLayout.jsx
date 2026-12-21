import { supplierArea } from 'data/supplierNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { countOrdersToHandle } from 'services/supplierOrderService';
import { DashboardLayout } from './DashboardLayout';

/** Supplier space shell, with the count of new orders to answer. Rendered behind <RequireRole role="fournisseur">. */
export function SupplierLayout() {
  const { data: ordersToHandle } = useServiceQuery(countOrdersToHandle);
  return <DashboardLayout area={supplierArea} badges={{ ordersToHandle }} />;
}
