import { useId, useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import { Button, Card, EmptyState, Skeleton } from 'components/ui';
import { cn } from 'lib/utils';

// Placeholder bars while a chart loads (full class names for Tailwind).
const SKELETON_BARS = ['h-[45%]', 'h-[70%]', 'h-[55%]', 'h-[85%]', 'h-[60%]', 'h-[75%]'];

/**
 * Frame for a chart: title, description, actions, and the loading, empty
 * and error states.
 * - `loading`, `error` + `onRetry`, `empty` (+ `emptyTitle`,
 *   `emptyDescription`)
 * - `table`: { caption, columns: [{ key, header, format?, align? }], rows }
 *   adds a "Voir les données" toggle that swaps the chart for a table, so
 *   every value is reachable as text (screen readers, colour-blind users,
 *   print).
 * - `height`: Tailwind height class of the plot area (default h-72)
 */
export function ChartCard({
  title,
  description,
  actions,
  loading = false,
  error,
  onRetry,
  empty = false,
  emptyTitle = 'Pas encore de données',
  emptyDescription = 'Les données apparaîtront ici dès la première activité sur la période.',
  table,
  height = 'h-72',
  className,
  children,
}) {
  const [showTable, setShowTable] = useState(false);
  const regionId = useId();
  const titleId = `${regionId}-title`;
  const canToggle = Boolean(table) && !loading && !error && !empty;

  let body;
  if (loading) {
    body = (
      <div className={cn('flex items-end gap-3 px-1', height)} aria-busy="true">
        {SKELETON_BARS.map((barHeight, i) => (
          <Skeleton key={i} className={cn('flex-1 rounded-inner', barHeight)} />
        ))}
        <span className="sr-only">Chargement du graphique</span>
      </div>
    );
  } else if (error) {
    body = (
      <EmptyState
        tone="danger"
        title="Impossible de charger ce graphique"
        description={typeof error === 'string' ? error : 'Vérifiez votre connexion puis réessayez.'}
        action={onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Réessayer</Button>}
        className={cn('justify-center py-6', height)}
      />
    );
  } else if (empty) {
    body = (
      <EmptyState
        icon={<BarChart3 />}
        title={emptyTitle}
        description={emptyDescription}
        className={cn('justify-center py-6', height)}
      />
    );
  } else if (showTable) {
    body = <ChartDataTable table={table} className={height} />;
  } else {
    body = <div className={height}>{children}</div>;
  }

  return (
    <Card as="section" aria-labelledby={titleId} className={cn('flex min-w-0 flex-col gap-4', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={titleId} className="text-h3 text-content">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-small text-content-secondary">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {canToggle && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={showTable ? <BarChart3 className="h-4 w-4" /> : <Table2 className="h-4 w-4" />}
              aria-pressed={showTable}
              onClick={() => setShowTable((value) => !value)}
            >
              {showTable ? 'Voir le graphique' : 'Voir les données'}
            </Button>
          )}
        </div>
      </div>
      {body}
    </Card>
  );
}

function ChartDataTable({ table, className }) {
  const { caption, columns, rows } = table;
  return (
    <div className={cn('overflow-auto rounded-control border border-border', className)}>
      <table className="w-full text-small">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-muted">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn('px-3 py-2 text-meta font-semibold text-content-secondary', column.align === 'end' ? 'text-end' : 'text-start')}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id ?? index} className="border-t border-border">
              {columns.map((column, columnIndex) => {
                const value = column.format ? column.format(row[column.key], row) : row[column.key];
                const Cell = columnIndex === 0 ? 'th' : 'td';
                return (
                  <Cell
                    key={column.key}
                    scope={columnIndex === 0 ? 'row' : undefined}
                    className={cn(
                      'px-3 py-2 tabular-nums text-content',
                      columnIndex === 0 && 'font-medium',
                      column.align === 'end' ? 'text-end' : 'text-start'
                    )}
                  >
                    {value}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
