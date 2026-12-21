import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessagesSquare, Search } from 'lucide-react';
import { UserAvatar } from 'components/admin/UserAvatar';
import { EmptyState, Skeleton } from 'components/ui';
import { cn } from 'lib/utils';
import { normalizeName } from 'services/rules';
import { formatRelativeTime } from 'utils/format';

const FILTERS = [
  { value: 'all', label: 'Toutes', test: () => true },
  { value: 'unread', label: 'Non lues', test: (conversation) => conversation.unreadCount > 0 },
  { value: 'orders', label: 'Commandes', test: (conversation) => conversation.type === 'ORDER' },
  { value: 'questions', label: 'Questions', test: (conversation) => conversation.type === 'INQUIRY' },
];

/**
 * The conversations of the signed-in account, latest first: filters,
 * search, and one link per conversation (`hrefFor(conversation)`).
 * `side`: supplier | merchant (whose messages read "Vous : …").
 */
export function ConversationList({ conversations, loading, error, onRetry, selectedId, hrefFor, side }) {
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const shown = useMemo(() => {
    const test = FILTERS.find((item) => item.value === filter).test;
    const needle = normalizeName(query);
    return (conversations ?? []).filter(
      (conversation) =>
        test(conversation) &&
        (!needle || normalizeName(`${conversation.counterpart.name} ${conversation.subject} ${conversation.lastMessage?.body ?? ''}`).includes(needle))
    );
  }, [conversations, filter, query]);

  return (
    <div className="flex min-h-0 flex-col">
      <div className="flex flex-col gap-3 border-b border-border p-3">
        <label className="relative block">
          <span className="sr-only">Rechercher une conversation</span>
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Nom, commande, message…"
            className="focus-ring h-10 w-full rounded-control border border-line bg-surface-raised ps-9 pe-3 text-small text-content placeholder:text-content-muted"
          />
        </label>
        <div role="group" aria-label="Filtrer les conversations" className="flex flex-wrap gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={cn(
                'focus-ring rounded-full px-3 py-1 text-meta font-semibold transition-colors duration-fast',
                filter === item.value ? 'bg-primary text-content-inverse' : 'bg-muted text-content-secondary hover:text-content'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex flex-col gap-3 p-3" aria-busy="true">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-16 rounded-control" />
            ))}
            <span className="sr-only">Chargement des conversations</span>
          </div>
        ) : error ? (
          <EmptyState tone="danger" title="Conversations indisponibles" description={error} action={onRetry && <button type="button" onClick={onRetry} className="focus-ring rounded-inner font-semibold text-primary-700 underline">Réessayer</button>} className="py-10" />
        ) : shown.length === 0 ? (
          <EmptyState
            icon={<MessagesSquare />}
            title={conversations?.length ? 'Aucune conversation ici' : 'Aucun message pour le moment'}
            description={conversations?.length ? 'Changez de filtre ou de recherche.' : 'Les questions des commerçants et les échanges sur vos commandes apparaîtront ici.'}
            className="py-10"
          />
        ) : (
          <ul aria-label="Conversations" className="divide-y divide-border">
            {shown.map((conversation) => {
              const selected = conversation.id === selectedId;
              const last = conversation.lastMessage;
              const prefix = last?.from === side ? 'Vous : ' : '';
              return (
                <li key={conversation.id}>
                  <Link
                    to={hrefFor(conversation)}
                    aria-current={selected ? 'page' : undefined}
                    className={cn(
                      'focus-ring flex gap-3 px-3 py-3 transition-colors duration-fast hover:bg-muted',
                      selected && 'bg-primary-50 hover:bg-primary-50'
                    )}
                  >
                    <UserAvatar name={conversation.counterpart.name} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={cn('truncate text-small text-content', conversation.unreadCount > 0 && 'font-semibold')}>{conversation.counterpart.name}</span>
                        {last && <time dateTime={last.at} className="shrink-0 text-meta text-content-muted">{formatRelativeTime(last.at)}</time>}
                      </span>
                      <span className="block truncate text-meta text-content-secondary">{conversation.subject}</span>
                      <span className="mt-0.5 flex items-center gap-2">
                        <span className={cn('min-w-0 flex-1 truncate text-meta', conversation.unreadCount > 0 ? 'font-medium text-content' : 'text-content-muted')}>
                          {last?.from === 'system' ? last.body : `${prefix}${last?.body ?? ''}`}
                        </span>
                        {conversation.unreadCount > 0 && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-meta font-semibold tabular-nums text-content-inverse">
                            {conversation.unreadCount}
                            <span className="sr-only"> non lu{conversation.unreadCount > 1 ? 's' : ''}</span>
                          </span>
                        )}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
