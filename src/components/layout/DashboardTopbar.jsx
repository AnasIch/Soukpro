import { Bell, LogOut, Menu, Settings } from 'lucide-react';
import { Dropdown, SearchBar } from 'components/ui';
import { cn } from 'utils/cn';

const initials = (name = '') =>
  name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

/**
 * Glass top bar of a dashboard (sticky at the top of the content column).
 * - `title` (the page h1) and optional `description`
 * - `onMenuClick`: shows the menu button below `lg` (opens the sidebar sheet)
 * - `onSearch(query)`: shows a search field from `md`
 * - `notifications`: unread count; `user`: { name, role }
 * - `onLogout`, `onSettings`: account menu actions
 */
export function DashboardTopbar({ title, description, onMenuClick, onSearch, searchPlaceholder = 'Rechercher…', notifications = 0, user, onLogout, onSettings, actions, className }) {
  const accountItems = [
    onSettings && { label: 'Paramètres', icon: <Settings className="h-4 w-4" />, onSelect: onSettings },
    onLogout && { label: 'Se déconnecter', icon: <LogOut className="h-4 w-4" />, onSelect: onLogout, danger: true },
  ].filter(Boolean);

  return (
    <header className={cn('glass sticky top-0 z-sticky rounded-none border-x-0 border-t-0', className)}>
      <div className="flex h-[4.5rem] items-center gap-3 px-4 sm:px-6">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Ouvrir le menu"
            className="focus-ring -ms-2 rounded-control p-2.5 text-content-secondary hover:bg-surface-muted hover:text-content lg:hidden"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-h3 font-semibold text-content">{title}</h1>
          {description && <p className="hidden truncate text-small text-content-secondary sm:block">{description}</p>}
        </div>

        {onSearch && <SearchBar showSubmit={false} onSearch={onSearch} placeholder={searchPlaceholder} className="hidden w-full max-w-xs md:flex" />}
        {actions}

        <button
          type="button"
          aria-label={notifications ? `Notifications, ${notifications} non lues` : 'Notifications'}
          className="focus-ring relative rounded-control p-2.5 text-content-secondary hover:bg-surface-muted hover:text-content"
        >
          <Bell className="h-6 w-6" aria-hidden="true" />
          {notifications > 0 && (
            <span className="absolute end-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-meta font-semibold text-navy ring-2 ring-surface-raised" aria-hidden="true">
              {notifications}
            </span>
          )}
        </button>

        {user && (
          <Dropdown
            align="end"
            items={accountItems.length ? accountItems : [{ label: user.name, disabled: true }]}
            trigger={({ ref, open, ...props }) => (
              <button
                ref={ref}
                type="button"
                {...props}
                aria-label={`Compte de ${user.name}`}
                className="focus-ring flex items-center gap-3 rounded-control p-1 pe-2 hover:bg-surface-muted"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-label font-semibold text-content-inverse" aria-hidden="true">
                  {initials(user.name)}
                </span>
                <span className="hidden text-start xl:block">
                  <span className="block max-w-40 truncate text-label text-content">{user.name}</span>
                  {user.role && <span className="block text-meta text-content-muted">{user.role}</span>}
                </span>
              </button>
            )}
          />
        )}
      </div>
    </header>
  );
}
