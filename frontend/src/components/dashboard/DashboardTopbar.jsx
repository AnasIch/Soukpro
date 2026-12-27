import { useLocation } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import { SidebarTrigger } from 'components/shadcn/sidebar';
import { Badge, Breadcrumbs } from 'components/ui';
import { USE_MOCK } from 'services/api';
import { AccountMenu } from './AccountMenu';
import { NotificationsMenu } from './NotificationsMenu';

/**
 * Glass bar above the pages of an area (administration, supplier space):
 * menu toggle, breadcrumb, demo label, notifications, account.
 * `area`: { label, home, findPage(pathname), roleLabel, settingsTo, notificationLink(notification) }.
 */
export function DashboardTopbar({ area }) {
  const { pathname } = useLocation();
  const page = area.findPage(pathname);
  const crumbs = [
    { label: area.label, to: area.home },
    { label: !page || page.to === area.home ? 'Tableau de bord' : page.label },
  ];

  return (
    <header className="glass sticky top-0 z-sticky flex h-16 shrink-0 items-center gap-2 border-x-0 border-t-0 border-b-line px-gutter sm:gap-3">
      <SidebarTrigger className="-ms-2" />
      <Breadcrumbs items={crumbs} className="hidden min-w-0 sm:block" />
      <div className="ms-auto flex items-center gap-1 sm:gap-2">
        {USE_MOCK && (
          <Badge variant="accent" className="hidden md:inline-flex">
            <FlaskConical aria-hidden="true" />
            Données de démonstration
          </Badge>
        )}
        <NotificationsMenu linkFor={area.notificationLink} />
        <AccountMenu roleLabel={area.roleLabel} settingsTo={area.settingsTo} />
      </div>
    </header>
  );
}
