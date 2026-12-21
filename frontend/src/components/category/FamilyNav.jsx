import { cn } from 'utils/cn';
import { toneOf } from './categoryTones';

export const familySectionId = (family) => `famille-${family.id}`;

/**
 * Sticky row of anchor chips, one per family, under the navbar. Each chip
 * scrolls to its section; the section in view is highlighted
 * (`activeId` from useScrollSpy) and marked aria-current.
 * Scrolls sideways inside itself on small screens, never the page.
 */
export function FamilyNav({ families, activeId, className }) {
  return (
    <nav aria-label="Familles de catégories" className={cn('glass sticky top-16 z-dropdown rounded-none border-x-0 border-t-0', className)}>
      <ul className="container-page flex gap-2 overflow-x-auto py-3">
        {families.map((family) => {
          const Icon = family.icon;
          const id = familySectionId(family);
          const active = id === activeId;
          return (
            <li key={family.id} className="shrink-0">
              <a
                href={`#${id}`}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'focus-ring flex h-11 items-center gap-2 rounded-full border px-4 text-label transition-colors duration-fast',
                  active
                    ? 'border-primary bg-primary text-content-inverse'
                    : 'border-line bg-surface-raised text-content-secondary hover:border-primary-200 hover:text-content'
                )}
              >
                <span
                  className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-full',
                    active ? 'bg-content-inverse/15 text-content-inverse' : toneOf(family.tone).tint
                  )}
                  aria-hidden="true"
                >
                  {Icon && <Icon className="h-4 w-4" />}
                </span>
                {family.label}
                <span className={cn('tabular-nums', active ? 'text-primary-100' : 'text-content-muted')}>{family.categories.length}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
