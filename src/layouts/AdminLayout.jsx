import { adminArea } from 'data/adminNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { countPendingProducts } from 'services/productService';
import { countPendingSuppliers } from 'services/supplierService';
import { DashboardLayout } from './DashboardLayout';

/** Administration shell, with the pending counts in the sidebar. Rendered behind <RequireRole role="admin">. */
export function AdminLayout() {
  const { data: pendingRequests } = useServiceQuery(countPendingSuppliers);
  const { data: pendingProducts } = useServiceQuery(countPendingProducts);
  return <DashboardLayout area={adminArea} badges={{ pendingRequests, pendingProducts }} />;
}
