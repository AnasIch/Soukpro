import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info, Send } from 'lucide-react';
import { UserAvatar } from 'components/admin/UserAvatar';
import { Button, StatusBadge } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { cn } from 'lib/utils';
import { markConversationRead, sendMessage } from 'services/messageService';
import { MESSAGE_MAX } from 'services/rules';
import { formatDate } from 'utils/format';

const timeFormatter = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
const dayKey = (iso) => new Date(iso).toDateString();

function dayLabel(iso) {
  const day = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (day.toDateString() === today.toDateString()) return 'Aujourd’hui';
  if (day.toDateString() === yesterday.toDateString()) return 'Hier';
  return formatDate(iso);
}

/**
 * One conversation: who it is with, what it is about, the messages by day,
 * and the box to answer (Entrée envoie, Maj + Entrée va à la ligne).
 * - `conversation`: from messageService (an order's conversation may have
 *   no `id` yet: the first message creates it, then `onCreated(id)`)
 * - `side`: supplier | merchant; `orderHref`, `productHref`: links shown in the header
 * - `backHref`: the list, on small screens
 */
export function ConversationThread({ conversation, side, orderHref, productHref, backHref, onCreated }) {
  const toast = useToast();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const count = conversation.messages.length;

  useEffect(() => {
    if (conversation.id && conversation.unreadCount > 0) markConversationRead(conversation.id).catch(() => {});
  }, [conversation.id, conversation.unreadCount]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [conversation.id, count]);

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const saved = await sendMessage(conversation.id ? { conversationId: conversation.id, body } : { orderId: conversation.orderId, body });
      setDraft('');
      if (!conversation.id) onCreated?.(saved.id);
    } catch (error) {
      toast.danger('Message non envoyé', { description: error.message });
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send();
    }
  };

  const { counterpart } = conversation;

  return (
    <section aria-labelledby="conversation-title" className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        {backHref && (
          <Button as={Link} to={backHref} variant="ghost" size="sm" iconOnly aria-label="Retour aux conversations" className="lg:hidden">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <UserAvatar name={counterpart.name} size="md" />
        <div className="min-w-0 flex-1">
          <h2 id="conversation-title" className="truncate text-label text-content">
            {counterpart.name}
            {counterpart.deleted && <span className="font-normal text-content-muted"> (compte supprimé)</span>}
          </h2>
          <p className="truncate text-meta text-content-secondary">
            {conversation.subject}
            {counterpart.detail && <span className="text-content-muted"> · {counterpart.detail}</span>}
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          {conversation.orderStatus && <StatusBadge status={conversation.orderStatus} />}
          {orderHref && (
            <Button as={Link} to={orderHref} variant="outline" size="sm">
              Voir la commande
            </Button>
          )}
          {productHref && (
            <Button as={Link} to={productHref} variant="outline" size="sm">
              Voir le produit
            </Button>
          )}
        </div>
      </header>

      <div role="log" aria-live="polite" aria-label={`Messages avec ${counterpart.name}`} className="min-h-0 flex-1 overflow-y-auto bg-surface px-4 py-4">
        {count === 0 ? (
          <p className="mx-auto mt-8 max-w-sm text-center text-small text-content-secondary">
            Aucun message pour le moment. Écrivez à {counterpart.name} : la conversation reste attachée à {conversation.type === 'ORDER' ? 'cette commande' : 'cette question'}.
          </p>
        ) : (
          <ol className="flex flex-col gap-2">
            {conversation.messages.map((message, index) => {
              const newDay = index === 0 || dayKey(message.at) !== dayKey(conversation.messages[index - 1].at);
              const mine = message.from === side;
              return (
                <Fragment key={message.id}>
                  {newDay && (
                    <li className="my-2 text-center text-meta font-semibold text-content-muted" aria-hidden="true">
                      {dayLabel(message.at)}
                    </li>
                  )}
                  {message.from === 'system' ? (
                    <li className="mx-auto flex max-w-md items-start gap-2 rounded-control bg-muted px-3 py-2 text-meta text-content-secondary">
                      <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {message.body} <time dateTime={message.at}>· {timeFormatter.format(new Date(message.at))}</time>
                      </span>
                    </li>
                  ) : (
                    <li className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                      <div
                        className={cn(
                          'max-w-[85%] rounded-card px-3.5 py-2 sm:max-w-[70%]',
                          mine ? 'rounded-ee-inner bg-primary text-content-inverse' : 'rounded-es-inner border border-line bg-surface-raised text-content'
                        )}
                      >
                        <p className="sr-only">{mine ? 'Vous' : counterpart.name} :</p>
                        <p className="whitespace-pre-line break-words text-small">{message.body}</p>
                        <p className={cn('mt-1 text-end text-meta', mine ? 'text-primary-100' : 'text-content-muted')}>
                          <time dateTime={message.at}>
                            <span className="sr-only">{dayLabel(message.at)}, </span>
                            {timeFormatter.format(new Date(message.at))}
                          </time>
                        </p>
                      </div>
                    </li>
                  )}
                </Fragment>
              );
            })}
          </ol>
        )}
        <div ref={endRef} />
      </div>

      {conversation.canWrite ? (
        <form
          className="flex items-end gap-2 border-t border-border bg-surface-raised p-3"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Votre message à {counterpart.name}</span>
            <textarea
              rows={2}
              value={draft}
              maxLength={MESSAGE_MAX}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Écrivez votre message… (Entrée pour envoyer, Maj + Entrée pour aller à la ligne)"
              className="focus-ring block max-h-40 min-h-[2.75rem] w-full resize-y rounded-control border border-line bg-surface-raised px-3 py-2 text-small text-content placeholder:text-content-muted"
            />
          </label>
          <Button type="submit" loading={sending} disabled={!draft.trim()} leftIcon={<Send className="h-4 w-4" />}>
            Envoyer
          </Button>
        </form>
      ) : (
        <p className="border-t border-border bg-muted px-4 py-3 text-small text-content-secondary">
          {counterpart.name} n’est plus sur SoukPro : cette conversation est conservée mais vous ne pouvez plus y répondre.
        </p>
      )}
    </section>
  );
}
