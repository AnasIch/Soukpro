import { Bell, CheckCheck, Store } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'components/shadcn/dropdown-menu';
import { useToast } from 'context/ToastContext';
import { ADMIN_ROUTES } from 'data/adminNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { cn } from 'lib/utils';
import { listNotifications, markAllNotificationsRead, markNotificationRead } from 'services/notificationService';
import { formatRelativeTime } from 'utils/format';

const linkFor = (notification) =>
  notification.productId
    ? `${ADMIN_ROUTES.products}?produit=${notification.productId}`
    : notification.supplierId
      ? `${ADMIN_ROUTES.suppliers}?fournisseur=${notification.supplierId}`
      : ADMIN_ROUTES.dashboard;

/**
 * Topbar bell: unread count, the latest notifications (new supplier
 * requests…), mark as read, and a link to what each one is about.
 */
export function NotificationsMenu() {
  const navigate = useNavigate();
  const toast = useToast();
  const { data } = useServiceQuery(listNotifications);
  const items = data?.items.slice(0, 8) ?? [];
  const unread = data?.unreadCount ?? 0;

  const open = (notification) => {
    if (!notification.read) markNotificationRead(notification.id).catch(() => {});
    navigate(linkFor(notification));
  };
  const readAll = () =>
    markAllNotificationsRead().catch(() => toast.danger('Action impossible', { description: 'Réessayez dans un instant.' }));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={unread ? `Notifications, ${unread} non lue${unread > 1 ? 's' : ''}` : 'Notifications'}
        className="focus-ring relative inline-flex h-10 w-10 items-center justify-center rounded-control text-content-secondary transition-colors duration-fast hover:bg-muted hover:text-content"
      >
        <Bell className="h-5 w-5" aria-hidden="true" />
        {unread > 0 && (
          <span
            className="absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-meta font-semibold leading-none tabular-nums text-content-inverse ring-2 ring-surface-raised"
            aria-hidden="true"
          >
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-2rem))] p-0">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <DropdownMenuLabel className="p-0 text-label text-content">Notifications</DropdownMenuLabel>
          {unread > 0 && (
            <button
              type="button"
              onClick={readAll}
              className="focus-ring inline-flex items-center gap-1.5 rounded-inner px-1.5 py-1 text-meta font-semibold text-primary-700 hover:bg-primary-50"
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              Tout marquer comme lu
            </button>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />
        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-small text-content-secondary">Aucune notification pour le moment.</p>
        ) : (
          <div className="max-h-96 overflow-y-auto p-1.5">
            {items.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                onSelect={() => open(notification)}
                className="items-start gap-3 px-3 py-2.5"
              >
                <span
                  className={cn(
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    notification.read ? 'bg-muted' : 'bg-accent-100'
                  )}
                  aria-hidden="true"
                >
                  <Store className={notification.read ? 'text-content-muted' : 'text-accent-800'} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-small text-content', !notification.read && 'font-semibold')}>
                    {notification.title}
                    {!notification.read && <span className="sr-only"> (non lue)</span>}
                  </span>
                  <span className="mt-0.5 block whitespace-normal text-meta text-content-secondary">{notification.message}</span>
                  <span className="mt-1 block text-meta text-content-muted">{formatRelativeTime(notification.createdAt)}</span>
                </span>
                {!notification.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />}
              </DropdownMenuItem>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
