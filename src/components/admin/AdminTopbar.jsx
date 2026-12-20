import { useLocation } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import { SidebarTrigger } from 'components/shadcn/sidebar';
import { Badge, Breadcrumbs } from 'components/ui';
import { ADMIN_ROUTES, findAdminPage } from 'data/adminNavigation';
import { AdminUserMenu } from './AdminUserMenu';
import { NotificationsMenu } from './NotificationsMenu';

/** Glass bar above admin pages: menu toggle, breadcrumb, demo label, notifications, account. */
export function AdminTopbar() {
  const { pathname } = useLocation();
  const page = findAdminPage(pathname);
  const crumbs =
    !page || page.to === ADMIN_ROUTES.dashboard
      ? [{ label: 'Administration', to: ADMIN_ROUTES.dashboard }, { label: 'Tableau de bord' }]
      : [{ label: 'Administration', to: ADMIN_ROUTES.dashboard }, { label: page.label }];

  return (
    <header className="glass sticky top-0 z-sticky flex h-16 shrink-0 items-center gap-2 border-x-0 border-t-0 border-b-line px-gutter sm:gap-3">
      <SidebarTrigger className="-ms-2" />
      <Breadcrumbs items={crumbs} className="hidden min-w-0 sm:block" />
      <div className="ms-auto flex items-center gap-1 sm:gap-2">
        <Badge variant="accent" className="hidden md:inline-flex">
          <FlaskConical aria-hidden="true" />
          Données de démonstration
        </Badge>
        <NotificationsMenu />
        <AdminUserMenu />
      </div>
    </header>
  );
}
