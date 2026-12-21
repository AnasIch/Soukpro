import { supplierArea } from 'data/supplierNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { countUnreadConversations } from 'services/messageService';
import { countOrdersToHandle } from 'services/supplierOrderService';
import { DashboardLayout } from './DashboardLayout';

/** Supplier space shell, with the counts of new orders to answer and unread conversations. Rendered behind <RequireRole role="fournisseur">. */
export function SupplierLayout() {
  const { data: ordersToHandle } = useServiceQuery(countOrdersToHandle);
  const { data: unreadMessages } = useServiceQuery(countUnreadConversations);
  return <DashboardLayout area={supplierArea} badges={{ ordersToHandle, unreadMessages }} />;
}
