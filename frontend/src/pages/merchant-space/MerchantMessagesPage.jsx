import { useSearchParams } from 'react-router-dom';
import { MessagesSquare } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { ConversationList } from 'components/messaging/ConversationList';
import { ConversationThread } from 'components/messaging/ConversationThread';
import { Card, EmptyState, LoadingSpinner } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { MERCHANT_ROUTES } from 'data/merchantNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { cn } from 'lib/utils';
import { getConversation, getOrderConversation, listConversations } from 'services/messageService';

const CONVERSATION_PARAM = 'conversation';
const ORDER_PARAM = 'commande';
const hrefFor = (conversation) => `${MERCHANT_ROUTES.messages}?${CONVERSATION_PARAM}=${conversation.id}`;

/**
 * /espace-commercant/messages: conversations with suppliers (one per
 * order, and questions asked before buying). `?conversation=<id>` opens one;
 * `?commande=<id>` opens an order's conversation, even before its first message.
 */
export default function MerchantMessagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const conversationId = searchParams.get(CONVERSATION_PARAM);
  const orderId = conversationId ? null : searchParams.get(ORDER_PARAM);
  const list = useServiceQuery(listConversations);
  const selected = useServiceQuery(
    () => (conversationId ? getConversation(conversationId) : orderId ? getOrderConversation(orderId) : Promise.resolve(null)),
    [conversationId, orderId]
  );
  const open = Boolean(conversationId || orderId);
  // A refetch for another conversation keeps the previous one until it answers: show only the matching one.
  const conversation =
    selected.data && (conversationId ? selected.data.id === conversationId : selected.data.orderId === orderId && !conversationId) ? selected.data : null;

  const openCreated = (id) => setSearchParams({ [CONVERSATION_PARAM]: id }, { replace: true });

  let thread;
  if (!open) {
    thread = (
      <EmptyState
        icon={<MessagesSquare />}
        title="Choisissez une conversation"
        description="Échangez avec vos fournisseurs sur vos commandes, ou posez-leur une question avant d’acheter. Tout reste enregistré dans SoukPro."
        className="m-auto py-10"
      />
    );
  } else if (selected.error && !conversation) {
    thread = <EmptyState tone="danger" title="Conversation introuvable" description={selected.error.message} className="m-auto py-10" />;
  } else if (!conversation) {
    thread = (
      <div className="m-auto">
        <LoadingSpinner />
      </div>
    );
  } else {
    thread = (
      <ConversationThread
        conversation={conversation}
        side="merchant"
        orderHref={conversation.orderId ? MERCHANT_ROUTES.order(conversation.orderId) : undefined}
        productHref={conversation.productId ? ROUTES.product(conversation.productId) : undefined}
        backHref={MERCHANT_ROUTES.messages}
        onCreated={openCreated}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <title>Messages · Espace commerçant SoukPro</title>
      <AdminPageHeader title="Messages" description="Vos échanges avec les fournisseurs : une conversation par commande, et vos questions avant d’acheter (bouton « Contacter le fournisseur » sur les pages produit et fournisseur)." />

      <Card padding="none" className="grid h-[calc(100dvh-14rem)] min-h-[32rem] overflow-hidden lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className={cn('min-h-0 flex-col border-border lg:flex lg:border-e', open ? 'hidden' : 'flex')}>
          <ConversationList
            conversations={list.data}
            loading={list.loading}
            error={list.error?.message}
            onRetry={list.reload}
            selectedId={conversation?.id}
            hrefFor={hrefFor}
            side="merchant"
          />
        </div>
        <div className={cn('min-h-0 flex-col lg:flex', open ? 'flex' : 'hidden')}>{thread}</div>
      </Card>
    </div>
  );
}
