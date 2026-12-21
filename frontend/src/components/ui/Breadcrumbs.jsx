import { Link } from 'react-router-dom';
import { cn } from 'utils/cn';
import { ChevronRightIcon } from './icons';

/**
 * Breadcrumb trail. `items`: [{ label, to }]; the last item is the current
 * page (no link, aria-current="page").
 */
export function Breadcrumbs({ items, className }) {
  return (
    <nav aria-label="Fil d'Ariane" className={className}>
      <ol className="flex flex-wrap items-center gap-1 text-small text-content-muted">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <li key={item.label} className="flex min-w-0 items-center gap-1">
              {current ? (
                <span aria-current="page" className="truncate font-medium text-content-secondary">
                  {item.label}
                </span>
              ) : (
                <>
                  <Link
                    to={item.to}
                    className={cn('focus-ring truncate rounded-sm transition-colors duration-fast hover:text-primary-700')}
                  >
                    {item.label}
                  </Link>
                  <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
