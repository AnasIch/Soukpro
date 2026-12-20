import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Stagger, StaggerItem } from 'components/motion';
import { cn } from 'utils/cn';
import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { Skeleton } from './Skeleton';

const align = { start: 'text-start', end: 'text-end', center: 'text-center' };
const hideBelow = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' };

const compare = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a ?? '').localeCompare(String(b ?? ''), 'fr', { numeric: true, sensitivity: 'base' });
};

/**
 * Data table for dashboards. Rows rise in one after another on load
 * (subtle, no blur); the table scrolls sideways inside its card on small
 * screens, never the page.
 *
 * columns: [{ key, header, cell?(row), sortValue?(row), sortable, align:
 *   'start' | 'end' | 'center', hideBelow: 'sm' | 'md' | 'lg', className }]
 * - `caption`: names the table (visually hidden unless `showCaption`)
 * - `getRowKey(row)`: defaults to row.id
 * - `defaultSort`: { key, direction: 'asc' | 'desc' }; sorting is local
 * - `loading`: skeleton rows; `error` + `onRetry`: error state
 * - `emptyState`: { title, description, action } when there are no rows
 * - `onRowClick(row)`: makes rows clickable (keep a link or button in a
 *   cell for keyboard users)
 */
export function DataTable({
  columns,
  rows,
  caption,
  showCaption = false,
  getRowKey = (row) => row.id,
  defaultSort,
  loading = false,
  loadingRows = 5,
  error,
  onRetry,
  emptyState = { title: 'Aucun élément', description: 'Rien à afficher pour le moment.' },
  onRowClick,
  className,
}) {
  const [sort, setSort] = useState(defaultSort ?? null);

  const sortedRows = useMemo(() => {
    if (!sort || !rows) return rows ?? [];
    const column = columns.find((c) => c.key === sort.key);
    if (!column) return rows;
    const value = column.sortValue ?? ((row) => row[column.key]);
    const sorted = [...rows].sort((a, b) => compare(value(a), value(b)));
    return sort.direction === 'desc' ? sorted.reverse() : sorted;
  }, [rows, columns, sort]);

  const toggleSort = (key) =>
    setSort((current) =>
      current?.key === key ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' } : { key, direction: 'asc' }
    );

  const cellClass = (column) => cn('px-4 py-3.5', align[column.align ?? 'start'], column.hideBelow && hideBelow[column.hideBelow], column.className);

  let body;
  if (error) {
    body = (
      <tr>
        <td colSpan={columns.length}>
          <EmptyState
            tone="danger"
            title="Impossible de charger les données"
            description={typeof error === 'string' ? error : 'Vérifiez votre connexion puis réessayez.'}
            action={
              onRetry && (
                <Button variant="outline" onClick={onRetry}>
                  Réessayer
                </Button>
              )
            }
          />
        </td>
      </tr>
    );
  } else if (loading) {
    body = Array.from({ length: loadingRows }, (_, i) => (
      <tr key={i} className="border-t border-line">
        {columns.map((column) => (
          <td key={column.key} className={cellClass(column)}>
            <Skeleton variant="text" className={i % 2 ? 'w-2/3' : 'w-4/5'} />
          </td>
        ))}
      </tr>
    ));
  } else if (!sortedRows.length) {
    body = (
      <tr>
        <td colSpan={columns.length}>
          <EmptyState {...emptyState} />
        </td>
      </tr>
    );
  }

  return (
    <div className={cn('overflow-hidden rounded-card border border-line bg-surface-raised shadow-card', className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-small" aria-busy={loading || undefined}>
          {caption && (
            <caption className={showCaption ? 'px-4 pt-4 text-start text-h3 font-semibold text-content' : 'sr-only'}>
              {caption}
            </caption>
          )}
          <thead>
            <tr className="bg-surface-muted/60">
              {columns.map((column) => {
                const active = sort?.key === column.key;
                const SortIcon = active ? (sort.direction === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                    className={cn(cellClass(column), 'whitespace-nowrap py-3 text-meta font-semibold uppercase tracking-eyebrow text-content-secondary')}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.key)}
                        className={cn(
                          'focus-ring -mx-1 inline-flex items-center gap-1.5 rounded-inner px-1 uppercase hover:text-content',
                          active && 'text-content'
                        )}
                      >
                        {column.header}
                        <SortIcon className={cn('h-4 w-4', !active && 'opacity-50')} aria-hidden="true" />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          {body ? (
            <tbody>{body}</tbody>
          ) : (
            <Stagger as="tbody">
              {sortedRows.map((row) => (
                <StaggerItem
                  as="tr"
                  key={getRowKey(row)}
                  variant="subtle"
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'border-t border-line transition-colors duration-fast hover:bg-surface-muted/60',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={cn(cellClass(column), 'text-content')}>
                      {column.cell ? column.cell(row) : row[column.key]}
                    </td>
                  ))}
                </StaggerItem>
              ))}
            </Stagger>
          )}
        </table>
      </div>
    </div>
  );
}
