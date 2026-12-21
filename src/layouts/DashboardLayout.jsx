import { Suspense, useEffect } from 'react';
import { NavLink, useLocation, useOutlet } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { DashboardTopbar } from 'components/dashboard/DashboardTopbar';
import { Logo } from 'components/layout/Logo';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from 'components/shadcn/sidebar';
import { LoadingSpinner } from 'components/ui';

/**
 * Shell of a signed-in area (administration, supplier space): navy sidebar
 * (collapsible on desktop, drawer on mobile), glass topbar, and the page,
 * which fades in on route change. Rendered behind <RequireRole>.
 * - `area`: { label, home, navigation, navLabel, storageKey, findPage,
 *   sidebarLabel, roleLabel, settingsTo, notificationLink } (see data/adminNavigation.js)
 * - `badges`: live counts by key, shown next to the entries that name one
 */
export function DashboardLayout({ area, badges = {} }) {
  const { pathname } = useLocation();
  const outlet = useOutlet();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <SidebarProvider storageKey={area.storageKey} className="bg-surface">
      <a
        href="#contenu-espace"
        className="focus-ring sr-only z-toast rounded-control bg-primary px-4 py-2 text-label text-content-inverse focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <DashboardSidebar area={area} badges={badges} />
      <SidebarInset>
        <DashboardTopbar area={area} />
        <main id="contenu-espace" key={pathname} className="page-enter flex-1 px-gutter py-6 lg:py-8">
          <div className="mx-auto w-full max-w-container">
            <Suspense
              fallback={
                <div className="flex min-h-[50vh] items-center justify-center">
                  <LoadingSpinner size="lg" />
                </div>
              }
            >
              {outlet}
            </Suspense>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

function DashboardSidebar({ area, badges }) {
  const { isMobile, setOpenMobile } = useSidebar();
  const closeOnMobile = () => isMobile && setOpenMobile(false);

  return (
    <Sidebar label={area.sidebarLabel}>
      <SidebarHeader>
        <Logo tone="light" className="focus-ring-dark group-data-[state=collapsed]/sidebar:[&>span]:sr-only" />
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label={area.navLabel ?? area.label} className="flex flex-col gap-6">
          {area.navigation.map((section) => (
            <SidebarGroup key={section.title}>
              <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
              <SidebarMenu>
                {section.items.map(({ label, to, icon: Icon, end, badge, badgeLabel = 'en attente' }) => {
                  const count = badge ? badges[badge] : undefined;
                  return (
                    <SidebarMenuItem key={to}>
                      <NavLinkButton to={to} end={end} label={label} onClick={closeOnMobile}>
                        <Icon aria-hidden="true" />
                        <SidebarLabel>{label}</SidebarLabel>
                        {count > 0 && (
                          <SidebarMenuBadge>
                            {count}
                            <span className="sr-only"> {badgeLabel}</span>
                          </SidebarMenuBadge>
                        )}
                      </NavLinkButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Voir le site public">
              <NavLink to="/" onClick={closeOnMobile}>
                <ExternalLink aria-hidden="true" />
                <SidebarLabel>Voir le site public</SidebarLabel>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

// NavLink knows whether it is active; the button reads it to style itself.
function NavLinkButton({ to, end, label, onClick, children }) {
  const { pathname } = useLocation();
  const active = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <SidebarMenuButton asChild isActive={active} tooltip={label} className="data-[active]:[&>svg]:text-accent">
      <NavLink to={to} end={end} onClick={onClick}>
        {active && <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-accent" aria-hidden="true" />}
        {children}
      </NavLink>
    </SidebarMenuButton>
  );
}
