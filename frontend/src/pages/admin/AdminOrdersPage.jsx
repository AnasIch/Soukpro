import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, Receipt } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { DataTable } from 'components/admin/DataTable';
import { MoneyText } from 'components/admin/MoneyText';
import { OrderDetailsSheet } from 'components/admin/OrderDetailsSheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'components/shadcn/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/shadcn/tabs';
import { StatusBadge } from 'components/ui';
import { ORDER_STATUSES, ORDER_STATUS_GROUPS, ORDER_STATUS_ORDER } from 'data/orderStatuses';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { listOrders } from 'services/orderService';
import { computeRevenue } from 'services/rules';
import { formatDate, formatNumber, formatPriceRounded } from 'utils/format';

const DETAILS_PARAM = 'commande';
const STATUS_PARAM = 'statut';
const PERIOD_PARAM = 'periode';
const ALL = 'toutes';
const DAY = 24 * 60 * 60 * 1000;

/** Tabs = the business groups the statistics use (data/orderStatuses). */
const GROUPS = [
  { value: ALL, label: 'Toutes', statuses: ORDER_STATUS_ORDER },
  { value: 'en-attente', label: 'En attente', statuses: ORDER_STATUS_GROUPS.pending },
  { value: 'en-cours', label: 'En cours', statuses: ORDER_STATUS_GROUPS.inProgress },
  { value: 'livrees', label: 'Livrées', statuses: ORDER_STATUS_GROUPS.delivered },
  { value: 'fermees', label: 'Refusées ou annulées', statuses: ORDER_STATUS_GROUPS.closed },
];

const PERIODS = [
  { value: 'tout', label: 'Toutes les dates', days: null },
  { value: '7j', label: '7 derniers jours', days: 7 },
  { value: '30j', label: '30 derniers jours', days: 30 },
  { value: '90j', label: '3 derniers mois', days: 90 },
];

const columns = [
  { accessorKey: 'id', header: 'Commande', cell: ({ row }) => <span className="whitespace-nowrap font-semibold text-content">{row.original.id}</span> },
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }) => <time dateTime={row.original.createdAt}>{formatDate(row.original.createdAt)}</time>,
  },
  {
    id: 'merchant',
    accessorFn: (order) => order.merchant.businessName || order.merchant.name,
    header: 'Commerçant',
    cell: ({ row }) => (
      <div className="min-w-[9rem]">
        <p className="text-content">{row.original.merchant.businessName || row.original.merchant.name}</p>
        <p className="text-meta text-content-muted">{row.original.city}</p>
      </div>
    ),
  },
  { id: 'supplierId', accessorFn: (order) => order.supplier.id ?? order.supplier.name, header: 'Fournisseur', meta: { hideBelow: 'md' }, cell: ({ row }) => row.original.supplier.name },
  { id: 'city', accessorKey: 'city', header: 'Ville', meta: { hideBelow: 'lg' } },
  { accessorKey: 'lineCount', header: 'Produits', meta: { align: 'end', hideBelow: 'lg' } },
  { accessorKey: 'total', header: 'Total', meta: { align: 'end' }, cell: ({ row }) => <MoneyText value={row.original.total} /> },
  {
    accessorKey: 'status',
    header: 'Statut',
    sortingFn: (a, b) => ORDER_STATUS_ORDER.indexOf(a.original.status) - ORDER_STATUS_ORDER.indexOf(b.original.status),
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
];

const uniqueOptions = (items, getValue, getLabel) =>
  [...new Map(items.map((item) => [getValue(item), getLabel(item)])).entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'fr'));

const searchText = (order) =>
  `${order.id} ${order.merchant.businessName} ${order.merchant.name} ${order.supplier.name} ${order.city} ${order.lines.map((line) => line.productName).join(' ')}`;

/** /admin/commandes: every order, read-only, by status group and period. */
export default function AdminOrdersPage() {
  const { data, loading, error, reload } = useServiceQuery(listOrders);
  const [searchParams, setSearchParams] = useSearchParams();

  const group = GROUPS.find((item) => item.value === searchParams.get(STATUS_PARAM)) ?? GROUPS[0];
  const period = PERIODS.find((item) => item.value === searchParams.get(PERIOD_PARAM)) ?? PERIODS[0];

  const setParam = (key, value, fallback) =>
    setSearchParams(
      (params) => {
        if (!value || value === fallback) params.delete(key);
        else params.set(key, value);
        return params;
      },
      { replace: true }
    );

  // Orders in the chosen period (the tab counts follow it).
  const inPeriod = useMemo(() => {
    if (!data || !period.days) return data;
    const from = Date.now() - period.days * DAY;
    return data.filter((order) => new Date(order.createdAt).getTime() >= from);
  }, [data, period]);

  const rows = useMemo(() => inPeriod?.filter((order) => group.statuses.includes(order.status)), [inPeriod, group]);

  const counts = useMemo(
    () => Object.fromEntries(GROUPS.map((item) => [item.value, inPeriod?.filter((order) => item.statuses.includes(order.status)).length ?? 0])),
    [inPeriod]
  );

  const filters = useMemo(() => {
    const orders = data ?? [];
    return [
      {
        columnId: 'status',
        label: 'Statut',
        options: group.statuses.map((status) => ({ value: status, label: ORDER_STATUSES[status].label })),
      },
      { columnId: 'supplierId', label: 'Fournisseur', options: uniqueOptions(orders, (o) => o.supplier.id ?? o.supplier.name, (o) => o.supplier.name) },
      { columnId: 'city', label: 'Ville', allLabel: 'Ville : toutes', options: uniqueOptions(orders, (o) => o.city, (o) => o.city) },
    ].filter((filter) => filter.options.length > 1);
  }, [data, group]);

  const summary = rows && {
    count: rows.length,
    amount: rows.reduce((sum, order) => sum + order.total, 0),
    revenue: computeRevenue(rows),
  };

  const details = data?.find((order) => order.id === searchParams.get(DETAILS_PARAM)) ?? null;
  const setDetails = (id) => setParam(DETAILS_PARAM, id);

  const periodSelect = (
    <Select value={period.value} onValueChange={(value) => setParam(PERIOD_PARAM, value, 'tout')} disabled={loading}>
      <SelectTrigger aria-label="Période" className="h-11 w-auto min-w-[11rem]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {PERIODS.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="flex flex-col gap-6">
      <title>Commandes · Administration SoukPro</title>
      <Tabs value={group.value} onValueChange={(value) => setParam(STATUS_PARAM, value, ALL)} className="flex flex-col gap-6">
        <AdminPageHeader
          title="Commandes"
          description="Toutes les commandes passées entre commerçants et fournisseurs. Consultation seule : chaque fournisseur fait avancer ses commandes."
        >
          <TabsList aria-label="Filtrer par statut" className="self-start">
            {GROUPS.map((item) => (
              <TabsTrigger key={item.value} value={item.value} disabled={loading}>
                {item.label}
                {!loading && (
                  <span className="rounded-full bg-surface-muted px-1.5 text-meta tabular-nums text-content-secondary">
                    {formatNumber(counts[item.value])}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </AdminPageHeader>

        <TabsContent value={group.value} className="mt-0 flex flex-col gap-3">
          {summary && (
            <p className="text-small text-content-secondary" aria-live="polite">
              <span className="font-semibold text-content">{formatNumber(summary.count)}</span> commande{summary.count > 1 ? 's' : ''},{' '}
              <span className="font-semibold text-content">{formatPriceRounded(summary.amount)}</span> au total, dont{' '}
              <span className="font-semibold text-content">{formatPriceRounded(summary.revenue)}</span> de chiffre d’affaires livré ({period.label.toLowerCase()}).
            </p>
          )}
          {/* key: a new tab or period starts on its first page with its own filters. */}
          <DataTable
            key={`${group.value}|${period.value}`}
            caption={group.value === ALL ? 'Commandes' : `Commandes : ${group.label.toLowerCase()}`}
            columns={columns}
            data={rows}
            loading={loading}
            error={error?.message}
            onRetry={reload}
            getSearchText={searchText}
            searchPlaceholder="N° de commande, commerçant, fournisseur, produit…"
            filters={filters}
            toolbar={periodSelect}
            rowActions={(order) => [{ label: 'Voir le détail', icon: Eye, onSelect: () => setDetails(order.id) }]}
            getRowLabel={(order) => `la commande ${order.id}`}
            onRowClick={(order) => setDetails(order.id)}
            initialSorting={[{ id: 'createdAt', desc: true }]}
            emptyState={{
              icon: <Receipt />,
              title: 'Aucune commande',
              description: period.days ? 'Aucune commande sur cette période. Essayez une période plus longue.' : 'Les commandes des commerçants apparaîtront ici.',
            }}
          />
        </TabsContent>
      </Tabs>

      <OrderDetailsSheet order={details} open={Boolean(details)} onOpenChange={(open) => !open && setDetails(null)} />
    </div>
  );
}
