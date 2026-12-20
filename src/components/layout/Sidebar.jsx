import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { cn } from 'utils/cn';
import { Logo } from './Logo';

/**
 * Dashboard sidebar (navy). `sections`: [{ title, items: [{ label, to,
 * icon (lucide component), badge, end }] }] (see data/dashboard.js).
 * `collapsed` shows icons only (labels stay available to screen readers
 * and as tooltips); `onToggleCollapse` adds the collapse button.
 * The layout decides where it sits: sticky column from `lg`, inside a
 * <Sheet side="start"> below (pass `onNavigate` to close it).
 */
export function Sidebar({ sections, collapsed = false, onToggleCollapse, onNavigate, footer, label = 'Navigation du tableau de bord', className }) {
  return (
    <div
      className={cn(
        'flex h-full flex-col bg-navy text-navy-muted',
        collapsed ? 'w-20' : 'w-72',
        className
      )}
    >
      <div className={cn('flex h-[4.5rem] shrink-0 items-center border-b border-navy-lighter', collapsed ? 'justify-center px-3' : 'justify-between px-5')}>
        {collapsed ? <Logo tone="light" iconOnly /> : <Logo tone="light" />}
        {onToggleCollapse && !collapsed && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Réduire le menu"
            className="focus-ring-dark rounded-control p-2 text-navy-muted transition-colors duration-fast hover:bg-navy-light hover:text-content-inverse"
          >
            <PanelLeftClose className="h-5 w-5 rtl:-scale-x-100" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label={label} className="flex-1 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.title} className="mb-6 last:mb-0">
            <p className={cn('mb-2 px-3 text-meta font-semibold uppercase tracking-eyebrow text-navy-muted', collapsed && 'sr-only')}>
              {section.title}
            </p>
            <ul className="space-y-1">
              {section.items.map(({ label: itemLabel, to, icon: Icon, badge, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    onClick={onNavigate}
                    title={collapsed ? itemLabel : undefined}
                    className={({ isActive }) =>
                      cn(
                        'focus-ring-dark group relative flex h-11 items-center gap-3 rounded-control text-label transition-colors duration-fast',
                        collapsed ? 'justify-center px-0' : 'px-3',
                        isActive ? 'bg-navy-light text-content-inverse' : 'hover:bg-navy-light/60 hover:text-content-inverse'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && <span className="absolute inset-y-2 start-0 w-1 rounded-full bg-accent" aria-hidden="true" />}
                        {Icon && <Icon className={cn('h-5 w-5 shrink-0', isActive && 'text-accent')} aria-hidden="true" />}
                        <span className={cn('min-w-0 flex-1 truncate', collapsed && 'sr-only')}>{itemLabel}</span>
                        {badge != null && (
                          <span
                            className={cn(
                              'flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-meta font-semibold text-navy',
                              collapsed && 'absolute end-2 top-1.5 h-4 min-w-4 px-1'
                            )}
                          >
                            {badge}
                            <span className="sr-only"> nouveaux</span>
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {(footer || (onToggleCollapse && collapsed)) && (
        <div className={cn('shrink-0 border-t border-navy-lighter p-3', collapsed && 'flex justify-center')}>
          {onToggleCollapse && collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Agrandir le menu"
              className="focus-ring-dark rounded-control p-2 text-navy-muted transition-colors duration-fast hover:bg-navy-light hover:text-content-inverse"
            >
              <PanelLeftOpen className="h-5 w-5 rtl:-scale-x-100" aria-hidden="true" />
            </button>
          ) : (
            footer
          )}
        </div>
      )}
    </div>
  );
}
