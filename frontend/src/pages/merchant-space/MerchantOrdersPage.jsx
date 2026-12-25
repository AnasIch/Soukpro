import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, MessagesSquare, Receipt, RotateCcw } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { DataTable } from 'components/admin/DataTable';
import { MoneyText } from 'components/admin/MoneyText';
import { OrderDetailsSheet } from 'components/admin/OrderDetailsSheet';
import { MerchantOrderActions, useReorder } from 'components/merchant-space/MerchantOrderActions';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'components/shadcn/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/shadcn/tabs';
import { StatusBadge } from 'components/ui';
import { MERCHANT_ROUTES } from 'data/merchantNavigation';
import { ORDER_STATUSES, ORDER_STATUS_GROUPS, ORDER_STATUS_ORDER } from 'data/orderStatuses';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { listMyOrders } from 'services/merchantOrderService';
import { computeRevenue } from 'services/rules';
import { formatDate, formatNumber, formatPriceRounded } from 'utils/format';

const DETAILS_PARAM = 'commande';
const STATUS_PARAM = 'statut';
const PERIOD_PARAM = 'periode';
const ALL = 'toutes';
const DAY = 24 * 60 * 60 * 1000;

/** Tabs = the business groups (data/orderStatuses), as the merchant sees them. */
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
    header: 'Passée le',
    cell: ({ row }) => <time dateTime={row.original.createdAt}>{formatDate(row.original.createdAt)}</time>,
  },
  {
    id: 'supplier',
    accessorFn: (order) => order.supplier.name,
    header: 'Fournisseur',
    cell: ({ row }) => (
      <div className="min-w-[9rem]">
        <p className="text-content">{row.original.supplier.name}</p>
        {row.original.supplier.city && <p className="text-meta text-content-muted">{row.original.supplier.city}</p>}
      </div>
    ),
  },
  { accessorKey: 'lineCount', header: 'Produits', meta: { align: 'end', hideBelow: 'lg' } },
  { accessorKey: 'total', header: 'Total', meta: { align: 'end' }, cell: ({ row }) => <MoneyText value={row.original.total} /> },
  {
    accessorKey: 'status',
    header: 'Statut',
    sortingFn: (a, b) => ORDER_STATUS_ORDER.indexOf(a.original.status) - ORDER_STATUS_ORDER.indexOf(b.original.status),
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
];

const searchText = (order) => `${order.id} ${order.supplier.name} ${order.supplier.city} ${order.lines.map((line) => line.productName).join(' ')}`;

/** /espace-commercant/commandes: the merchant's orders, by status group and period, with the details and what it can do. */
export default function MerchantOrdersPage() {
  const { data, loading, error, reload } = useServiceQuery(listMyOrders);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { reorder } = useReorder();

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

  const filters = useMemo(
    () =>
      [
        { columnId: 'status', label: 'Statut', options: group.statuses.map((status) => ({ value: status, label: ORDER_STATUSES[status].label })) },
        {
          columnId: 'supplier',
          label: 'Fournisseur',
          allLabel: 'Fournisseur : tous',
          options: [...new Set((data ?? []).map((order) => order.supplier.name))].sort((a, b) => a.localeCompare(b, 'fr')).map((name) => ({ value: name, label: name })),
        },
      ].filter((filter) => filter.options.length > 1),
    [data, group]
  );

  const summary = rows && { count: rows.length, amount: rows.reduce((sum, order) => sum + order.total, 0), spent: computeRevenue(rows) };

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
      <title>Mes commandes · Espace commerçant SoukPro</title>
      <Tabs value={group.value} onValueChange={(value) => setParam(STATUS_PARAM, value, ALL)} className="flex flex-col gap-6">
        <AdminPageHeader
          title="Mes commandes"
          description="Une commande par fournisseur. Vous pouvez annuler une commande tant que le fournisseur ne l’a pas acceptée ; ensuite, écrivez-lui."
        >
          <TabsList aria-label="Filtrer par statut" className="self-start">
            {GROUPS.map((item) => (
              <TabsTrigger key={item.value} value={item.value} disabled={loading}>
                {item.label}
                {!loading && <span className="rounded-full bg-surface-muted px-1.5 text-meta tabular-nums text-content-secondary">{formatNumber(counts[item.value])}</span>}
              </TabsTrigger>
            ))}
          </TabsList>
        </AdminPageHeader>

        <TabsContent value={group.value} className="mt-0 flex flex-col gap-3">
          {summary && (
            <p className="text-small text-content-secondary" aria-live="polite">
              <span className="font-semibold text-content">{formatNumber(summary.count)}</span> commande{summary.count > 1 ? 's' : ''},{' '}
              <span className="font-semibold text-content">{formatPriceRounded(summary.amount)}</span> au total, dont{' '}
              <span className="font-semibold text-content">{formatPriceRounded(summary.spent)}</span> livrés ({period.label.toLowerCase()}).
            </p>
          )}
          <DataTable
            key={`${group.value}|${period.value}`}
            caption={group.value === ALL ? 'Mes commandes' : `Mes commandes : ${group.label.toLowerCase()}`}
            columns={columns}
            data={rows}
            loading={loading}
            error={error?.message}
            onRetry={reload}
            getSearchText={searchText}
            searchPlaceholder="N° de commande, fournisseur, produit…"
            filters={filters}
            toolbar={periodSelect}
            rowActions={(order) => [
              { label: 'Voir le détail', icon: Eye, onSelect: () => setDetails(order.id) },
              { label: 'Commander à nouveau', icon: RotateCcw, onSelect: () => reorder(order) },
              { label: 'Écrire au fournisseur', icon: MessagesSquare, onSelect: () => navigate(`${MERCHANT_ROUTES.messages}?commande=${order.id}`) },
            ]}
            getRowLabel={(order) => `la commande ${order.id}`}
            onRowClick={(order) => setDetails(order.id)}
            initialSorting={[{ id: 'createdAt', desc: true }]}
            emptyState={{
              icon: <Receipt />,
              title: 'Aucune commande',
              description: period.days ? 'Aucune commande sur cette période. Essayez une période plus longue.' : 'Vos commandes apparaîtront ici dès votre premier achat.',
            }}
          />
        </TabsContent>
      </Tabs>

      <OrderDetailsSheet
        audience="merchant"
        order={details}
        open={Boolean(details)}
        onOpenChange={(open) => !open && setDetails(null)}
        footer={details && <MerchantOrderActions order={details} />}
      />
    </div>
  );
}
