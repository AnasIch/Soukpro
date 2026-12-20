import { Suspense, useEffect } from 'react';
import { NavLink, useLocation, useOutlet } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { AdminTopbar } from 'components/admin/AdminTopbar';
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
import { adminNavigation } from 'data/adminNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { countPendingProducts } from 'services/productService';
import { countPendingSuppliers } from 'services/supplierService';

/**
 * Administration shell: navy sidebar (collapsible on desktop, drawer on
 * mobile), glass topbar, and the page, which fades in on route change.
 * Rendered behind <RequireRole role="admin">.
 */
export function AdminLayout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <SidebarProvider storageKey="soukpro.admin.sidebar" className="bg-surface">
      <a
        href="#contenu-admin"
        className="focus-ring sr-only z-toast rounded-control bg-primary px-4 py-2 text-label text-content-inverse focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <AdminSidebar />
      <SidebarInset>
        <AdminTopbar />
        <main id="contenu-admin" key={pathname} className="page-enter flex-1 px-gutter py-6 lg:py-8">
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

function AdminSidebar() {
  const { isMobile, setOpenMobile } = useSidebar();
  const { data: pendingRequests } = useServiceQuery(countPendingSuppliers);
  const { data: pendingProducts } = useServiceQuery(countPendingProducts);
  const badges = { pendingRequests, pendingProducts };
  const closeOnMobile = () => isMobile && setOpenMobile(false);

  return (
    <Sidebar label="Navigation de l’administration">
      <SidebarHeader>
        <Logo tone="light" className="focus-ring-dark group-data-[state=collapsed]/sidebar:[&>span]:sr-only" />
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Administration" className="flex flex-col gap-6">
          {adminNavigation.map((section) => (
            <SidebarGroup key={section.title}>
              <SidebarGroupLabel>{section.title}</SidebarGroupLabel>
              <SidebarMenu>
                {section.items.map(({ label, to, icon: Icon, end, badge }) => {
                  const count = badge ? badges[badge] : undefined;
                  return (
                    <SidebarMenuItem key={to}>
                      <NavLinkButton to={to} end={end} label={label} onClick={closeOnMobile}>
                        <Icon aria-hidden="true" />
                        <SidebarLabel>{label}</SidebarLabel>
                        {count > 0 && (
                          <SidebarMenuBadge>
                            {count}
                            <span className="sr-only"> en attente</span>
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
