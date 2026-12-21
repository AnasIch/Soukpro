import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, Clock, Package, Receipt, Store, Users } from 'lucide-react';
import { ActivityFeed } from 'components/admin/ActivityFeed';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { AdminStatCard } from 'components/admin/AdminStatCard';
import { ChartCard } from 'components/admin/ChartCard';
import { groupByStatus, MonthlyBarChart, OrdersByStatusChart, RegistrationsChart } from 'components/admin/charts';
import { DataTable } from 'components/admin/DataTable';
import { MoneyText } from 'components/admin/MoneyText';
import { PendingRequestsCard } from 'components/admin/PendingRequestsCard';
import { Stagger, StaggerItem } from 'components/motion';
import { Button, StatusBadge } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { ADMIN_ROUTES } from 'data/adminNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { listOrders } from 'services/orderService';
import { getDashboardStats } from 'services/statsService';
import { listSuppliers } from 'services/supplierService';
import { formatDate, formatNumber, formatPriceRounded } from 'utils/format';

const KPIS = [
  { key: 'suppliers', label: 'Fournisseurs approuvés', icon: Store, tone: 'primary', to: ADMIN_ROUTES.suppliers },
  { key: 'merchants', label: 'Commerçants', icon: Users, tone: 'info', to: ADMIN_ROUTES.users },
  { key: 'products', label: 'Produits publiés', icon: Package, tone: 'accent', to: ADMIN_ROUTES.products },
  { key: 'orders', label: 'Commandes', icon: Receipt, tone: 'success', to: ADMIN_ROUTES.orders },
  { key: 'pendingRequests', label: 'Demandes en attente', icon: Clock, tone: 'navy', to: `${ADMIN_ROUTES.suppliers}?statut=PENDING` },
];

const orderColumns = [
  {
    accessorKey: 'id',
    header: 'Commande',
    cell: ({ row }) => (
      <Link
        to={`${ADMIN_ROUTES.orders}?commande=${row.original.id}`}
        onClick={(event) => event.stopPropagation()}
        className="focus-ring rounded-inner font-semibold text-content hover:text-primary-700 hover:underline"
      >
        {row.original.id}
      </Link>
    ),
  },
  { id: 'merchant', accessorFn: (order) => order.merchant.businessName, header: 'Commerçant' },
  { id: 'supplier', accessorFn: (order) => order.supplier.name, header: 'Fournisseur', meta: { hideBelow: 'md' } },
  { accessorKey: 'total', header: 'Total', meta: { align: 'end' }, cell: ({ row }) => <MoneyText value={row.original.total} /> },
  { accessorKey: 'status', header: 'Statut', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  { accessorKey: 'createdAt', header: 'Date', meta: { hideBelow: 'lg' }, cell: ({ row }) => formatDate(row.original.createdAt) },
];

/** /admin: KPIs, charts, pending requests, latest orders and activity. Updates live when data changes. */
export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const stats = useServiceQuery(getDashboardStats);
  const suppliers = useServiceQuery(listSuppliers);
  const orders = useServiceQuery(listOrders);

  const pending = useMemo(
    () => suppliers.data?.filter((supplier) => supplier.status === 'PENDING').sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [suppliers.data]
  );
  const latestOrders = useMemo(() => orders.data?.slice(0, 6), [orders.data]);
  const data = stats.data;
  const chartState = { loading: stats.loading, error: stats.error?.message, onRetry: stats.reload };

  return (
    <div className="flex flex-col gap-6">
      <title>Tableau de bord · Administration SoukPro</title>
      <AdminPageHeader
        title="Tableau de bord"
        description={`Bonjour ${user.name.split(' ')[0]}, voici l’activité de la marketplace.`}
        actions={
          <Button as={Link} to={ADMIN_ROUTES.statistics} variant="outline" size="sm" leftIcon={<BarChart3 className="h-4 w-4" />}>
            Voir les statistiques
          </Button>
        }
      />

      <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-label="Indicateurs clés">
        {KPIS.map(({ key, ...kpi }) => (
          <StaggerItem as="li" key={key}>
            <AdminStatCard
              {...kpi}
              value={data?.kpis[key].value ?? 0}
              trend={data?.kpis[key].trend ?? undefined}
              trendLabel="sur 30 jours"
              hint={
                key === 'pendingRequests'
                  ? 'À valider'
                  : key === 'products' && data?.kpis.pendingProducts.value
                    ? `${data.kpis.pendingProducts.value} en attente de validation`
                    : undefined
              }
              loading={stats.loading}
              className="h-full"
            />
          </StaggerItem>
        ))}
      </Stagger>

      {stats.error && !data && (
        <p role="alert" className="rounded-control bg-danger-50 px-4 py-3 text-small text-danger-700">
          Les indicateurs n’ont pas pu être chargés : {stats.error.message}{' '}
          <button type="button" onClick={stats.reload} className="focus-ring rounded-inner font-semibold underline">
            Réessayer
          </button>
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          title="Commandes par mois"
          description={data ? `6 derniers mois, ${formatPriceRounded(data.summary.revenue)} de chiffre d’affaires livré.` : '6 derniers mois.'}
          className="xl:col-span-2"
          {...chartState}
          empty={data?.ordersPerMonth.every((month) => month.orders === 0)}
          table={
            data && {
              caption: 'Commandes par mois',
              columns: [
                { key: 'label', header: 'Mois' },
                { key: 'orders', header: 'Commandes', align: 'end', format: formatNumber },
                { key: 'revenue', header: 'CA livré', align: 'end', format: formatPriceRounded },
              ],
              rows: data.ordersPerMonth,
            }
          }
        >
          {data && <MonthlyBarChart data={data.ordersPerMonth} />}
        </ChartCard>

        <ChartCard
          title="Commandes par statut"
          description="Toutes les commandes, par étape."
          height="min-h-72"
          {...chartState}
          empty={data?.summary.total === 0}
          table={
            data && {
              caption: 'Commandes par statut',
              columns: [
                { key: 'label', header: 'Statut' },
                { key: 'count', header: 'Commandes', align: 'end', format: formatNumber },
              ],
              rows: [...data.ordersByStatus, ...groupByStatus(data.ordersByStatus).map((group) => ({ ...group, label: `Total ${group.label.toLowerCase()}` }))],
            }
          }
        >
          {data && <OrdersByStatusChart byStatus={data.ordersByStatus} />}
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          title="Nouvelles inscriptions"
          description="Commerçants et fournisseurs inscrits chaque mois."
          className="xl:col-span-2"
          {...chartState}
          table={
            data && {
              caption: 'Nouvelles inscriptions par mois',
              columns: [
                { key: 'label', header: 'Mois' },
                { key: 'merchants', header: 'Commerçants', align: 'end' },
                { key: 'suppliers', header: 'Fournisseurs', align: 'end' },
              ],
              rows: data.registrationsPerMonth,
            }
          }
        >
          {data && <RegistrationsChart data={data.registrationsPerMonth} />}
        </ChartCard>

        <PendingRequestsCard suppliers={pending} loading={suppliers.loading} error={suppliers.error} onRetry={suppliers.reload} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section aria-labelledby="latest-orders-title" className="flex min-w-0 flex-col gap-3 xl:col-span-2">
          <div className="flex items-end justify-between gap-3">
            <h2 id="latest-orders-title" className="text-h3 text-content">
              Dernières commandes
            </h2>
            <Button as={Link} to={ADMIN_ROUTES.orders} variant="ghost" size="sm">
              Toutes les commandes
            </Button>
          </div>
          <DataTable
            caption="Dernières commandes"
            columns={orderColumns}
            data={latestOrders}
            loading={orders.loading}
            error={orders.error?.message}
            onRetry={orders.reload}
            pageSize={6}
            onRowClick={(order) => navigate(`${ADMIN_ROUTES.orders}?commande=${order.id}`)}
            emptyState={{ title: 'Aucune commande pour le moment' }}
          />
        </section>
        <ActivityFeed events={data?.activity} loading={stats.loading} error={stats.error} onRetry={stats.reload} />
      </div>
    </div>
  );
}
