import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, MessagesSquare, Receipt } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { DataTable } from 'components/admin/DataTable';
import { MoneyText } from 'components/admin/MoneyText';
import { OrderDetailsSheet } from 'components/admin/OrderDetailsSheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'components/shadcn/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/shadcn/tabs';
import { OrderStatusActions } from 'components/supplier-space/OrderStatusActions';
import { Button, StatusBadge } from 'components/ui';
import { SUPPLIER_ROUTES } from 'data/supplierNavigation';
import { ORDER_STATUSES, ORDER_STATUS_GROUPS, ORDER_STATUS_ORDER } from 'data/orderStatuses';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { computeRevenue } from 'services/rules';
import { listMyOrders } from 'services/supplierOrderService';
import { formatDate, formatNumber, formatPriceRounded } from 'utils/format';

const DETAILS_PARAM = 'commande';
const STATUS_PARAM = 'statut';
const PERIOD_PARAM = 'periode';
const ALL = 'toutes';
const DAY = 24 * 60 * 60 * 1000;

/** Tabs = the business groups (data/orderStatuses); "À traiter" = new orders waiting for an answer. */
const GROUPS = [
  { value: ALL, label: 'Toutes', statuses: ORDER_STATUS_ORDER },
  { value: 'en-attente', label: 'À traiter', statuses: ORDER_STATUS_GROUPS.pending },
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

const buildColumns = () => [
  { accessorKey: 'id', header: 'Commande', cell: ({ row }) => <span className="whitespace-nowrap font-semibold text-content">{row.original.id}</span> },
  {
    accessorKey: 'createdAt',
    header: 'Reçue le',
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
  { id: 'city', accessorKey: 'city', header: 'Ville', meta: { hideBelow: 'xl' } },
  { accessorKey: 'lineCount', header: 'Produits', meta: { align: 'end', hideBelow: 'lg' } },
  { accessorKey: 'total', header: 'Total', meta: { align: 'end' }, cell: ({ row }) => <MoneyText value={row.original.total} /> },
  {
    accessorKey: 'status',
    header: 'Statut',
    sortingFn: (a, b) => ORDER_STATUS_ORDER.indexOf(a.original.status) - ORDER_STATUS_ORDER.indexOf(b.original.status),
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    id: 'next',
    header: 'Prochaine étape',
    enableSorting: false,
    meta: { hideBelow: 'md' },
    cell: ({ row }) =>
      row.original.actions.length ? (
        // The buttons must not open the row's details.
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <div onClick={(event) => event.stopPropagation()}>
          <OrderStatusActions order={row.original} compact />
        </div>
      ) : (
        <span className="text-small text-content-muted">Terminée</span>
      ),
  },
];

const uniqueOptions = (items, getValue) =>
  [...new Set(items.map(getValue))].sort((a, b) => a.localeCompare(b, 'fr')).map((value) => ({ value, label: value }));

const searchText = (order) =>
  `${order.id} ${order.merchant.businessName} ${order.merchant.name} ${order.city} ${order.lines.map((line) => line.productName).join(' ')}`;

/** /espace-fournisseur/commandes: the supplier's orders, by status group and period; it answers and moves them forward. */
export default function SupplierOrdersPage() {
  const { data, loading, error, reload } = useServiceQuery(listMyOrders);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const columns = useMemo(buildColumns, []);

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
        { columnId: 'city', label: 'Ville', allLabel: 'Ville : toutes', options: uniqueOptions(data ?? [], (order) => order.city) },
      ].filter((filter) => filter.options.length > 1),
    [data, group]
  );

  const summary = rows && { count: rows.length, amount: rows.reduce((sum, order) => sum + order.total, 0), revenue: computeRevenue(rows) };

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
      <title>Commandes · Espace fournisseur SoukPro</title>
      <Tabs value={group.value} onValueChange={(value) => setParam(STATUS_PARAM, value, ALL)} className="flex flex-col gap-6">
        <AdminPageHeader
          title="Commandes"
          description="Les commandes que les commerçants vous ont passées. Acceptez ou refusez les nouvelles, puis faites-les avancer jusqu’à la livraison : le commerçant est prévenu à chaque étape."
        >
          <TabsList aria-label="Filtrer par statut" className="self-start">
            {GROUPS.map((item) => (
              <TabsTrigger key={item.value} value={item.value} disabled={loading}>
                {item.label}
                {!loading && (
                  <span
                    className={
                      item.value === 'en-attente' && counts[item.value] > 0
                        ? 'rounded-full bg-accent px-1.5 text-meta font-semibold tabular-nums text-content'
                        : 'rounded-full bg-surface-muted px-1.5 text-meta tabular-nums text-content-secondary'
                    }
                  >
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
          <DataTable
            key={`${group.value}|${period.value}`}
            caption={group.value === ALL ? 'Mes commandes' : `Mes commandes : ${group.label.toLowerCase()}`}
            columns={columns}
            data={rows}
            loading={loading}
            error={error?.message}
            onRetry={reload}
            getSearchText={searchText}
            searchPlaceholder="N° de commande, commerçant, ville, produit…"
            filters={filters}
            toolbar={periodSelect}
            rowActions={(order) => [
              { label: 'Voir le détail', icon: Eye, onSelect: () => setDetails(order.id) },
              { label: 'Écrire au commerçant', icon: MessagesSquare, onSelect: () => navigate(`${SUPPLIER_ROUTES.messages}?commande=${order.id}`) },
            ]}
            getRowLabel={(order) => `la commande ${order.id}`}
            onRowClick={(order) => setDetails(order.id)}
            initialSorting={[{ id: 'createdAt', desc: true }]}
            emptyState={{
              icon: <Receipt />,
              title: group.value === 'en-attente' ? 'Aucune commande à traiter' : 'Aucune commande',
              description: period.days
                ? 'Aucune commande sur cette période. Essayez une période plus longue.'
                : 'Les commandes des commerçants apparaîtront ici dès qu’ils commanderont vos produits.',
            }}
          />
        </TabsContent>
      </Tabs>

      <OrderDetailsSheet
        audience="supplier"
        order={details}
        open={Boolean(details)}
        onOpenChange={(open) => !open && setDetails(null)}
        footer={
          details && (
            <div className="flex flex-col gap-3">
              {details.actions.length > 0 && <OrderStatusActions order={details} />}
              <Button
                as={Link}
                to={`${SUPPLIER_ROUTES.messages}?commande=${details.id}`}
                variant="ghost"
                size="sm"
                leftIcon={<MessagesSquare className="h-4 w-4" />}
                className="self-start"
              >
                {details.merchant.deleted ? 'Voir la conversation' : 'Écrire au commerçant'}
              </Button>
            </div>
          )
        }
      />
    </div>
  );
}
