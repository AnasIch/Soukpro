import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Clock, Hourglass, Receipt, ShoppingCart, Store, Truck, Wallet } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { AdminStatCard } from 'components/admin/AdminStatCard';
import { ChartCard } from 'components/admin/ChartCard';
import { MonthlyBarChart, RankingBarChart } from 'components/admin/charts';
import { DataTable } from 'components/admin/DataTable';
import { MoneyText } from 'components/admin/MoneyText';
import { Stagger, StaggerItem } from 'components/motion';
import { Button, StatusBadge } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useCart } from 'context/CartContext';
import { MERCHANT_ROUTES } from 'data/merchantNavigation';
import { ROUTES } from 'data/navigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { listMyOrders } from 'services/merchantOrderService';
import { getMyMerchantDashboard } from 'services/statsService';
import { formatDate, formatNumber, formatPriceRounded } from 'utils/format';

const KPIS = [
  { key: 'spent', label: 'Achats livrés', icon: Wallet, tone: 'success', format: 'money', trendLabel: 'sur 30 jours' },
  { key: 'orders', label: 'Commandes passées', icon: Receipt, tone: 'primary', trendLabel: 'sur 30 jours' },
  { key: 'pending', label: 'En attente', icon: Hourglass, tone: 'accent', to: `${MERCHANT_ROUTES.orders}?statut=en-attente`, hint: 'Pas encore acceptées par le fournisseur' },
  { key: 'inProgress', label: 'En cours', icon: Truck, tone: 'info', to: `${MERCHANT_ROUTES.orders}?statut=en-cours`, hint: 'Acceptées, en préparation ou expédiées' },
  { key: 'suppliers', label: 'Fournisseurs', icon: Store, tone: 'navy', to: ROUTES.suppliers, hint: 'Avec qui vous avez déjà commandé' },
];

const columns = [
  {
    accessorKey: 'id',
    header: 'Commande',
    cell: ({ row }) => (
      <Link
        to={MERCHANT_ROUTES.order(row.original.id)}
        onClick={(event) => event.stopPropagation()}
        className="focus-ring whitespace-nowrap rounded-inner font-semibold text-content hover:text-primary-700 hover:underline"
      >
        {row.original.id}
      </Link>
    ),
  },
  {
    id: 'supplier',
    accessorFn: (order) => order.supplier.name,
    header: 'Fournisseur',
    cell: ({ row }) => <span className="block min-w-[9rem] text-content">{row.original.supplier.name}</span>,
  },
  { accessorKey: 'total', header: 'Total', meta: { align: 'end' }, cell: ({ row }) => <MoneyText value={row.original.total} /> },
  { accessorKey: 'status', header: 'Statut', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  { accessorKey: 'createdAt', header: 'Passée le', meta: { hideBelow: 'lg' }, cell: ({ row }) => formatDate(row.original.createdAt) },
];

/** Orders on their way, the furthest along first (shipped, then preparing, accepted, pending). */
const OPEN_ORDER = { SHIPPED: 0, PREPARING: 1, ACCEPTED: 2, PENDING: 3 };

/** /espace-commercant: the merchant's spending, the orders on their way, its suppliers. */
export default function MerchantDashboardPage() {
  const { user } = useAuth();
  const { lineCount } = useCart();
  const navigate = useNavigate();
  const stats = useServiceQuery(getMyMerchantDashboard);
  const orders = useServiceQuery(listMyOrders);

  const openOrders = useMemo(
    () =>
      orders.data
        ?.filter((order) => order.status in OPEN_ORDER)
        .sort((a, b) => OPEN_ORDER[a.status] - OPEN_ORDER[b.status] || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 6),
    [orders.data]
  );

  const data = stats.data;
  const firstName = user.name.split(' ')[0];
  const chartState = { loading: stats.loading, error: stats.error?.message, onRetry: stats.reload };

  return (
    <div className="flex flex-col gap-6">
      <title>Tableau de bord · Espace commerçant SoukPro</title>
      <AdminPageHeader
        title={`Bonjour ${firstName}`}
        description={user.businessName ? `Voici les achats de ${user.businessName} sur SoukPro.` : 'Voici vos achats sur SoukPro.'}
        actions={
          <>
            {lineCount > 0 && (
              <Button as={Link} to={ROUTES.cart} variant="outline" size="sm" leftIcon={<ShoppingCart className="h-4 w-4" />}>
                Mon panier ({lineCount})
              </Button>
            )}
            <Button as={Link} to={ROUTES.catalogue} size="sm" leftIcon={<Store className="h-4 w-4" />}>
              Commander
            </Button>
          </>
        }
      />

      <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-label="Indicateurs clés">
        {KPIS.map(({ key, ...kpi }) => (
          <StaggerItem as="li" key={key}>
            <AdminStatCard {...kpi} value={data?.kpis[key].value ?? 0} trend={data?.kpis[key].trend ?? undefined} loading={stats.loading} className="h-full" />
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

      <section aria-labelledby="open-orders-title" className="flex min-w-0 flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="open-orders-title" className="text-h3 text-content">
              Commandes en cours
            </h2>
            <p className="mt-0.5 text-small text-content-secondary">Les plus avancées d’abord : expédiées, en préparation, acceptées, puis en attente de réponse.</p>
          </div>
          <Button as={Link} to={MERCHANT_ROUTES.orders} variant="ghost" size="sm">
            Toutes mes commandes
          </Button>
        </div>
        <DataTable
          caption="Commandes en cours"
          columns={columns}
          data={openOrders}
          loading={orders.loading}
          error={orders.error?.message}
          onRetry={orders.reload}
          pageSize={6}
          onRowClick={(order) => navigate(MERCHANT_ROUTES.order(order.id))}
          emptyState={{
            icon: <Clock />,
            title: 'Aucune commande en cours',
            description: 'Vos commandes apparaissent ici jusqu’à leur livraison.',
            action: (
              <Button as={Link} to={ROUTES.catalogue} variant="outline" size="sm">
                Parcourir le catalogue
              </Button>
            ),
          }}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          title="Achats livrés par mois"
          description={data ? `6 derniers mois, ${formatPriceRounded(data.spentPerMonth.reduce((sum, month) => sum + month.revenue, 0))} au total.` : '6 derniers mois.'}
          className="xl:col-span-2"
          {...chartState}
          empty={data?.spentPerMonth.every((month) => month.revenue === 0)}
          emptyDescription="Vos achats comptent une fois la commande livrée."
          table={
            data && {
              caption: 'Achats livrés par mois',
              columns: [
                { key: 'label', header: 'Mois' },
                { key: 'orders', header: 'Commandes', align: 'end', format: formatNumber },
                { key: 'revenue', header: 'Achats livrés', align: 'end', format: formatPriceRounded },
              ],
              rows: data.spentPerMonth,
            }
          }
        >
          {data && <MonthlyBarChart data={data.spentPerMonth} dataKey="revenue" label="Achats livrés" money />}
        </ChartCard>

        <ChartCard
          title="Mes principaux fournisseurs"
          description="Classés par achats livrés."
          {...chartState}
          empty={!data?.topSuppliers.length}
          emptyDescription="Vos fournisseurs apparaîtront ici après vos premières livraisons."
          table={
            data && {
              caption: 'Mes principaux fournisseurs',
              columns: [
                { key: 'name', header: 'Fournisseur' },
                { key: 'orders', header: 'Commandes livrées', align: 'end', format: formatNumber },
                { key: 'spent', header: 'Achats livrés', align: 'end', format: formatPriceRounded },
              ],
              rows: data.topSuppliers,
            }
          }
        >
          {data && <RankingBarChart data={data.topSuppliers} dataKey="spent" label="Achats livrés" money color={2} />}
        </ChartCard>
      </div>
    </div>
  );
}
