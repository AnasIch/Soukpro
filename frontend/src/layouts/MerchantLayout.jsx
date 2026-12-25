import { useCart } from 'context/CartContext';
import { merchantArea } from 'data/merchantNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { countMyOpenOrders } from 'services/merchantOrderService';
import { countUnreadConversations } from 'services/messageService';
import { DashboardLayout } from './DashboardLayout';

/** Merchant space shell, with the counts of orders on their way, unread conversations and cart lines. Rendered behind <RequireRole role="commercant">. */
export function MerchantLayout() {
  const { lineCount } = useCart();
  const { data: openOrders } = useServiceQuery(countMyOpenOrders);
  const { data: unreadMessages } = useServiceQuery(countUnreadConversations);
  return <DashboardLayout area={merchantArea} badges={{ openOrders, unreadMessages, cartLines: lineCount }} />;
}
