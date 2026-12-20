import { Fragment, useEffect, useMemo, useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ArrowUpDown, MoreHorizontal, SearchX } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'components/shadcn/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'components/shadcn/select';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from 'components/shadcn/table';
import { Button, Card, EmptyState, Pagination, SearchBar, Skeleton } from 'components/ui';
import { cn } from 'lib/utils';
import { formatNumber } from 'utils/format';

const ALL = '__all__';
const align = { start: 'text-start', end: 'text-end', center: 'text-center' };
const hideBelow = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' };

/** Lower case, accents removed: "Fès" matches "fes". */
const normalize = (text) =>
  String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

const frenchSort = (rowA, rowB, columnId) => {
  const a = rowA.getValue(columnId);
  const b = rowB.getValue(columnId);
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a ?? '').localeCompare(String(b ?? ''), 'fr', { numeric: true, sensitivity: 'base' });
};

const exactFilter = (row, columnId, value) => value === undefined || row.getValue(columnId) === value;

const defaultColumn = { sortingFn: frenchSort, filterFn: exactFilter };
const defaultRowId = (row) => row.id;
const defaultRowLabel = (row) => row.name ?? row.id;

/**
 * Admin data table (TanStack Table + shadcn Table): search, select filters,
 * sorting, pagination, a row actions menu, and the loading, empty, no-result
 * and error states. Sorting, filtering and paging are local.
 *
 * - `columns`: TanStack column defs ({ accessorKey | accessorFn, id, header,
 *   cell, enableSorting }) with optional `meta`: { align: start | end |
 *   center, hideBelow: sm | md | lg, className }
 * - `data`, `caption` (names the table for screen readers)
 * - `getSearchText(row)`: text the search box matches (accents ignored);
 *   no search box without it. `searchPlaceholder`
 * - `filters`: [{ columnId, label, options: [{ value, label }] }]
 * - `rowActions(row)`: [{ label, icon, onSelect, variant: 'destructive',
 *   disabled, separatorBefore }]; `getRowLabel(row)` names the row in
 *   the menu button ("Actions pour …")
 * - `onRowClick(row)`: opens details; keep a button or link in a cell for
 *   keyboard users
 * - `loading`, `error` + `onRetry`, `emptyState`: { title, description,
 *   action, icon }
 * - `initialSorting`: [{ id, desc }], `initialFilters`: [{ id, value }]
 *   (e.g. from the address; change the table's `key` to apply new ones),
 *   `pageSize` (10), `toolbar`: extra
 *   controls at the end of the toolbar
 */
export function DataTable({
  columns,
  data,
  caption,
  getRowId = defaultRowId,
  getSearchText,
  searchPlaceholder = 'Rechercher…',
  filters = [],
  rowActions,
  getRowLabel = defaultRowLabel,
  onRowClick,
  loading = false,
  error,
  onRetry,
  emptyState,
  initialSorting = [],
  initialFilters = [],
  pageSize = 10,
  toolbar,
  className,
}) {
  const [query, setQuery] = useState('');
  const [sorting, setSorting] = useState(initialSorting);
  const [columnFilters, setColumnFilters] = useState(initialFilters);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize });

  const rows = useMemo(() => {
    const items = data ?? [];
    const needle = normalize(query.trim());
    if (!getSearchText || !needle) return items;
    return items.filter((row) => normalize(getSearchText(row)).includes(needle));
  }, [data, query, getSearchText]);

  const allColumns = useMemo(() => {
    if (!rowActions) return columns;
    return [
      ...columns,
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        enableSorting: false,
        meta: { align: 'end', className: 'w-14' },
        cell: ({ row }) => <RowActions items={rowActions(row.original)} label={getRowLabel(row.original)} />,
      },
    ];
  }, [columns, rowActions, getRowLabel]);

  const table = useReactTable({
    data: rows,
    columns: allColumns,
    defaultColumn,
    getRowId,
    state: { sorting, columnFilters, pagination },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onPaginationChange: setPagination,
    // Paging stays put when a row changes (e.g. after "Suspendre"); it
    // resets only when the search or a filter changes (below).
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const pageCount = table.getPageCount();
  const total = table.getFilteredRowModel().rows.length;
  const visibleRows = table.getRowModel().rows;
  const hasFilters = Boolean(query.trim()) || columnFilters.length > 0;

  // Back to a valid page when rows disappear (filters, deletions).
  useEffect(() => {
    if (pagination.pageIndex > 0 && pagination.pageIndex >= pageCount) {
      setPagination((current) => ({ ...current, pageIndex: Math.max(pageCount - 1, 0) }));
    }
  }, [pageCount, pagination.pageIndex]);

  const toFirstPage = () => setPagination((current) => ({ ...current, pageIndex: 0 }));
  const updateQuery = (value) => {
    setQuery(value);
    toFirstPage();
  };
  const setFilter = (columnId, value) => {
    table.getColumn(columnId)?.setFilterValue(value === ALL ? undefined : value);
    toFirstPage();
  };
  const clearFilters = () => {
    setQuery('');
    setColumnFilters([]);
    toFirstPage();
  };

  const showToolbar = getSearchText || filters.length > 0 || toolbar;
  const first = pagination.pageIndex * pagination.pageSize + 1;
  const last = Math.min(first + pagination.pageSize - 1, total);

  let content;
  if (error) {
    content = (
      <EmptyState
        tone="danger"
        title="Impossible de charger les données"
        description={typeof error === 'string' ? error : 'Vérifiez votre connexion puis réessayez.'}
        action={onRetry && <Button variant="outline" onClick={onRetry}>Réessayer</Button>}
      />
    );
  } else if (!loading && (data ?? []).length === 0) {
    content = (
      <EmptyState
        icon={emptyState?.icon}
        title={emptyState?.title ?? 'Aucun élément pour le moment'}
        description={emptyState?.description}
        action={emptyState?.action}
      />
    );
  } else if (!loading && total === 0) {
    content = (
      <EmptyState
        icon={<SearchX />}
        title="Aucun résultat"
        description="Aucune ligne ne correspond à la recherche ou aux filtres."
        action={<Button variant="outline" onClick={clearFilters}>Effacer les filtres</Button>}
      />
    );
  } else {
    content = (
      <Table aria-busy={loading || undefined}>
        {caption && <TableCaption className="sr-only">{caption}</TableCaption>}
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => (
                <SortableHead key={header.id} header={header} />
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {loading
            ? Array.from({ length: Math.min(pagination.pageSize, 6) }, (_, index) => (
                <TableRow key={`skeleton-${index}`} className="hover:bg-transparent">
                  {table.getVisibleLeafColumns().map((column) => (
                    <TableCell key={column.id} className={cellClasses(column)}>
                      <Skeleton variant="text" className={column.id === 'actions' ? 'ms-auto w-8' : 'w-3/4 min-w-16'} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : visibleRows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  className={cn(onRowClick && 'cursor-pointer')}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cellClasses(cell.column)}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>
    );
  }

  return (
    <Card padding="none" className={cn('min-w-0 overflow-hidden', className)}>
      {showToolbar && (
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center">
          {getSearchText && (
            <SearchBar
              value={query}
              onChange={updateQuery}
              onSearch={updateQuery}
              placeholder={searchPlaceholder}
              label="Rechercher dans le tableau"
              showSubmit={false}
              className="w-full lg:max-w-xs"
            />
          )}
          {filters.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <Select
                  key={filter.columnId}
                  value={table.getColumn(filter.columnId)?.getFilterValue() ?? ALL}
                  onValueChange={(value) => setFilter(filter.columnId, value)}
                  disabled={loading}
                >
                  <SelectTrigger aria-label={`Filtrer par ${filter.label.toLowerCase()}`} className="h-11 w-auto min-w-[10rem]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>{filter.allLabel ?? `${filter.label} : tous`}</SelectItem>
                    {filter.options.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ))}
            </div>
          )}
          {(hasFilters || toolbar) && (
            <div className="flex flex-wrap items-center gap-2 lg:ms-auto">
              {hasFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Effacer les filtres
                </Button>
              )}
              {toolbar}
            </div>
          )}
        </div>
      )}

      {content}

      {!loading && !error && total > 0 && (
        <div className="flex flex-col items-center gap-3 border-t border-border px-4 py-3 sm:flex-row sm:justify-between">
          <p className="text-small text-content-secondary" aria-live="polite">
            {pageCount > 1
              ? `${formatNumber(first)}–${formatNumber(last)} sur ${formatNumber(total)} résultats`
              : `${formatNumber(total)} résultat${total > 1 ? 's' : ''}`}
          </p>
          <Pagination
            page={pagination.pageIndex + 1}
            totalPages={pageCount}
            onPageChange={(page) => table.setPageIndex(page - 1)}
          />
        </div>
      )}
    </Card>
  );
}

function cellClasses(column) {
  const meta = column.columnDef.meta ?? {};
  return cn(align[meta.align ?? 'start'], meta.hideBelow && hideBelow[meta.hideBelow], meta.className);
}

function SortableHead({ header }) {
  const { column } = header;
  const sorted = column.getIsSorted();
  const label = header.isPlaceholder ? null : flexRender(column.columnDef.header, header.getContext());
  const meta = column.columnDef.meta ?? {};
  const SortIcon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;

  return (
    <TableHead
      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
      className={cellClasses(column)}
    >
      {column.getCanSort() ? (
        <button
          type="button"
          onClick={column.getToggleSortingHandler()}
          className={cn(
            'focus-ring -mx-2 inline-flex items-center gap-1.5 rounded-inner px-2 py-1 transition-colors duration-fast hover:bg-muted hover:text-content',
            meta.align === 'end' && 'flex-row-reverse'
          )}
        >
          {label}
          <SortIcon className={cn('h-3.5 w-3.5', sorted ? 'text-primary-700' : 'text-content-muted')} aria-hidden="true" />
        </button>
      ) : (
        label
      )}
    </TableHead>
  );
}

function RowActions({ items, label }) {
  const visible = items.filter(Boolean);
  if (!visible.length) return null;
  return (
    // The menu must not trigger the row's onRowClick.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div onClick={(event) => event.stopPropagation()} className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" iconOnly aria-label={`Actions pour ${label}`}>
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {visible.map(({ label: itemLabel, icon: Icon, onSelect, variant, disabled, separatorBefore }) => (
            <Fragment key={itemLabel}>
              {separatorBefore && <DropdownMenuSeparator />}
              <DropdownMenuItem variant={variant} disabled={disabled} onSelect={onSelect}>
                {Icon && <Icon aria-hidden="true" />}
                {itemLabel}
              </DropdownMenuItem>
            </Fragment>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
