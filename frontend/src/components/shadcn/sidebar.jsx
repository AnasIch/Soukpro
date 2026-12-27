import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { PanelLeft } from 'lucide-react';
import { useMediaQuery } from 'hooks/useMediaQuery';
import { cn } from 'lib/utils';
import { readStorage, writeStorage } from 'utils/storage';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from './sheet';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip';

// shadcn/ui Sidebar, adapted and trimmed (see README.md). Desktop (lg+):
// a sticky navy column, expanded (18rem) or collapsed to icons (4.5rem),
// remembered in localStorage; Ctrl/⌘ + B toggles it. Below lg: a drawer
// (Sheet) from the start side. The width changes at once (no width
// animation, see the scroll-animations skill); labels fade in.

const MOBILE_QUERY = '(max-width: 1023px)';
const SidebarContext = createContext(null);

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error('useSidebar must be used inside <SidebarProvider>.');
  return context;
}

/** `storageKey` remembers expanded / collapsed between visits. */
export function SidebarProvider({ storageKey = 'soukpro.sidebar', defaultOpen = true, className, children }) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [open, setOpenState] = useState(() => readStorage(storageKey, defaultOpen));
  const [openMobile, setOpenMobile] = useState(false);

  const setOpen = useCallback(
    (value) => {
      setOpenState((current) => {
        const next = typeof value === 'function' ? value(current) : value;
        writeStorage(storageKey, next);
        return next;
      });
    },
    [storageKey]
  );

  const toggleSidebar = useCallback(
    () => (isMobile ? setOpenMobile((value) => !value) : setOpen((value) => !value)),
    [isMobile, setOpen]
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key?.toLowerCase() === 'b') {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleSidebar]);

  // Leaving the mobile layout closes the drawer.
  useEffect(() => {
    if (!isMobile) setOpenMobile(false);
  }, [isMobile]);

  const value = useMemo(
    () => ({ state: open ? 'expanded' : 'collapsed', open, setOpen, openMobile, setOpenMobile, isMobile, toggleSidebar }),
    [open, setOpen, openMobile, isMobile, toggleSidebar]
  );

  return (
    <SidebarContext.Provider value={value}>
      <TooltipProvider>
        <div className={cn('flex min-h-screen w-full', className)}>{children}</div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}

/** The navigation column. `label` names it for screen readers (drawer title on mobile). */
export function Sidebar({ label = 'Menu', className, children }) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="start"
          hideClose
          className={cn('w-72 max-w-[85vw] gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground', className)}
        >
          <SheetTitle className="sr-only">{label}</SheetTitle>
          <SheetDescription className="sr-only">Pages de l’espace, à ouvrir d’un toucher.</SheetDescription>
          <div data-state="expanded" className="group/sidebar flex h-full flex-col">
            {children}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      aria-label={label}
      data-state={state}
      className={cn(
        'group/sidebar sticky top-0 z-sticky flex h-screen shrink-0 flex-col border-e border-sidebar-border bg-sidebar text-sidebar-foreground',
        state === 'expanded' ? 'w-72' : 'w-[4.5rem]',
        className
      )}
    >
      {children}
    </aside>
  );
}

/** Opens the drawer (mobile) or collapses the column (desktop). */
export function SidebarTrigger({ className, ...props }) {
  const { toggleSidebar, state, isMobile, openMobile } = useSidebar();
  const expanded = isMobile ? openMobile : state === 'expanded';
  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-expanded={expanded}
      aria-label={isMobile ? 'Ouvrir le menu' : expanded ? 'Réduire le menu' : 'Agrandir le menu'}
      title={isMobile ? undefined : 'Ctrl + B'}
      className={cn(
        'focus-ring inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-content-secondary transition-colors duration-fast hover:bg-muted hover:text-content',
        className
      )}
      {...props}
    >
      <PanelLeft className="h-5 w-5 rtl:-scale-x-100" aria-hidden="true" />
    </button>
  );
}

/** The page column next to the sidebar. */
export function SidebarInset({ className, ...props }) {
  return <div className={cn('flex min-w-0 flex-1 flex-col', className)} {...props} />;
}

export function SidebarHeader({ className, ...props }) {
  return (
    <div
      className={cn(
        'flex h-16 shrink-0 items-center border-b border-sidebar-border px-5 group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-3',
        className
      )}
      {...props}
    />
  );
}

export function SidebarContent({ className, ...props }) {
  return <div className={cn('flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 py-5', className)} {...props} />;
}

export function SidebarFooter({ className, ...props }) {
  return <div className={cn('shrink-0 border-t border-sidebar-border p-3', className)} {...props} />;
}

export function SidebarGroup({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1', className)} {...props} />;
}

/** Section title; hidden visually when collapsed (kept for screen readers). */
export function SidebarGroupLabel({ className, ...props }) {
  return (
    <p
      className={cn(
        'mb-1 px-3 text-meta font-medium text-sidebar-foreground/80 group-data-[state=collapsed]/sidebar:sr-only',
        className
      )}
      {...props}
    />
  );
}

export function SidebarMenu({ className, ...props }) {
  return <ul className={cn('flex flex-col gap-1', className)} {...props} />;
}

export function SidebarMenuItem({ className, ...props }) {
  return <li className={cn('relative', className)} {...props} />;
}

/** Text that disappears (sr-only) when the column is collapsed. */
export function SidebarLabel({ className, ...props }) {
  return (
    <span
      className={cn(
        'min-w-0 flex-1 truncate motion-safe:animate-in motion-safe:fade-in-0 group-data-[state=collapsed]/sidebar:sr-only',
        className
      )}
      {...props}
    />
  );
}

/**
 * A navigation entry. Use `asChild` with a NavLink; `isActive` marks the
 * current page; `tooltip` shows its name when the column is collapsed.
 */
export function SidebarMenuButton({ asChild = false, isActive = false, tooltip, className, ...props }) {
  const { state, isMobile } = useSidebar();
  const Comp = asChild ? Slot : 'button';
  const button = (
    <Comp
      data-active={isActive || undefined}
      className={cn(
        'focus-ring-dark relative flex h-11 w-full items-center gap-3 rounded-control px-3 text-label transition-colors duration-fast',
        'hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
        'data-[active]:bg-sidebar-accent data-[active]:text-sidebar-accent-foreground',
        'group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-0',
        '[&>svg]:h-5 [&>svg]:w-5 [&>svg]:shrink-0',
        className
      )}
      {...props}
    />
  );
  if (!tooltip || isMobile || state === 'expanded') return button;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right">{tooltip}</TooltipContent>
    </Tooltip>
  );
}

/** Count next to an entry (e.g. pending requests); a dot-sized pill when collapsed. */
export function SidebarMenuBadge({ className, ...props }) {
  return (
    <span
      className={cn(
        'flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-meta font-semibold tabular-nums text-navy',
        'group-data-[state=collapsed]/sidebar:absolute group-data-[state=collapsed]/sidebar:end-1.5 group-data-[state=collapsed]/sidebar:top-1 group-data-[state=collapsed]/sidebar:h-4 group-data-[state=collapsed]/sidebar:min-w-4 group-data-[state=collapsed]/sidebar:px-1',
        className
      )}
      {...props}
    />
  );
}
