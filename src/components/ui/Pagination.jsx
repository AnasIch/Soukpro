import { cn } from 'utils/cn';
import { getPageRange } from 'utils/pagination';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

const itemBase =
  'focus-ring inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-control px-3 text-label ' +
  'transition-colors duration-fast ease-standard disabled:pointer-events-none disabled:opacity-40';

/**
 * Page navigation. Tablet/desktop show page numbers; mobile shows
 * "Page X sur Y" between previous/next to save space.
 */
export function Pagination({ page, totalPages, onPageChange, siblingCount = 1, className }) {
  if (totalPages <= 1) return null;

  const pages = getPageRange(page, totalPages, siblingCount);
  const go = (target) => {
    if (target >= 1 && target <= totalPages && target !== page) onPageChange(target);
  };

  return (
    <nav aria-label="Pagination" className={className}>
      <ul className="flex items-center gap-1">
        <li>
          <button
            type="button"
            onClick={() => go(page - 1)}
            disabled={page === 1}
            aria-label="Page précédente"
            className={cn(itemBase, 'text-content-secondary hover:bg-surface-muted hover:text-content')}
          >
            <ChevronLeftIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Précédent</span>
          </button>
        </li>

        {pages.map((item) =>
          typeof item === 'number' ? (
            <li key={item} className="hidden sm:block">
              <button
                type="button"
                onClick={() => go(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={cn(
                  itemBase,
                  item === page
                    ? 'bg-primary text-content-inverse'
                    : 'text-content-secondary hover:bg-surface-muted hover:text-content'
                )}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} className="hidden px-1 text-content-muted sm:block" aria-hidden="true">
              …
            </li>
          )
        )}

        <li className="px-2 text-small text-content-secondary sm:hidden">
          Page {page} sur {totalPages}
        </li>

        <li>
          <button
            type="button"
            onClick={() => go(page + 1)}
            disabled={page === totalPages}
            aria-label="Page suivante"
            className={cn(itemBase, 'text-content-secondary hover:bg-surface-muted hover:text-content')}
          >
            <span className="hidden sm:inline">Suivant</span>
            <ChevronRightIcon className="h-4 w-4" />
          </button>
        </li>
      </ul>
    </nav>
  );
}
