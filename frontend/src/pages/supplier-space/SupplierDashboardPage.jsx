import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, Clock, ExternalLink, Inbox, Package, PackagePlus, Receipt, Truck, Wallet } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { AdminStatCard } from 'components/admin/AdminStatCard';
import { ChartCard } from 'components/admin/ChartCard';
import { groupByStatus, MonthlyBarChart, OrdersByStatusChart, RankingBarChart } from 'components/admin/charts';
import { DataTable } from 'components/admin/DataTable';
import { MoneyText } from 'components/admin/MoneyText';
import { Stagger, StaggerItem } from 'components/motion';
import { PendingApprovalPanel } from 'components/supplier-space/PendingApprovalPanel';
import { Button, StatusBadge } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { SUPPLIER_ROUTES } from 'data/supplierNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { getMySupplierDashboard } from 'services/statsService';
import { getMyCompany } from 'services/supplierCompanyService';
import { listMyOrders } from 'services/supplierOrderService';
import { formatDate, formatNumber, formatPriceRounded } from 'utils/format';

const orderLink = (id) => `${SUPPLIER_ROUTES.orders}?commande=${id}`;

const KPIS = [
  { key: 'revenue', label: 'Chiffre d’affaires livré', icon: Wallet, tone: 'success', format: 'money', trendLabel: 'sur 30 jours' },
  { key: 'orders', label: 'Commandes reçues', icon: Receipt, tone: 'primary', trendLabel: 'sur 30 jours' },
  { key: 'ordersToHandle', label: 'À traiter', icon: Inbox, tone: 'accent', to: `${SUPPLIER_ROUTES.orders}?statut=en-attente`, hint: 'Nouvelles commandes à accepter ou refuser' },
  { key: 'inProgress', label: 'En cours', icon: Truck, tone: 'info', to: `${SUPPLIER_ROUTES.orders}?statut=en-cours`, hint: 'Acceptées, en préparation ou expédiées' },
  { key: 'publishedProducts', label: 'Produits en ligne', icon: Package, tone: 'navy', to: SUPPLIER_ROUTES.products },
];

const columns = [
  {
    accessorKey: 'id',
    header: 'Commande',
    cell: ({ row }) => (
      <Link
        to={orderLink(row.original.id)}
        onClick={(event) => event.stopPropagation()}
        className="focus-ring whitespace-nowrap rounded-inner font-semibold text-content hover:text-primary-700 hover:underline"
      >
        {row.original.id}
      </Link>
    ),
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
  { accessorKey: 'total', header: 'Total', meta: { align: 'end' }, cell: ({ row }) => <MoneyText value={row.original.total} /> },
  { accessorKey: 'status', header: 'Statut', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
  { accessorKey: 'createdAt', header: 'Reçue le', meta: { hideBelow: 'lg' }, cell: ({ row }) => formatDate(row.original.createdAt) },
];

/** Open orders first (new ones, then the oldest in progress), for the "À traiter" table. */
const OPEN_ORDER = { PENDING: 0, ACCEPTED: 1, PREPARING: 2, SHIPPED: 3 };

/** /espace-fournisseur: the supplier's figures, the orders to handle, best sellers. A pending supplier sees where its request stands. */
export default function SupplierDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const company = useServiceQuery(getMyCompany);
  const stats = useServiceQuery(getMySupplierDashboard);
  const orders = useServiceQuery(listMyOrders);

  const openOrders = useMemo(
    () =>
      orders.data
        ?.filter((order) => order.status in OPEN_ORDER)
        .sort((a, b) => OPEN_ORDER[a.status] - OPEN_ORDER[b.status] || a.createdAt.localeCompare(b.createdAt))
        .slice(0, 6),
    [orders.data]
  );

  const data = stats.data;
  const firstName = user.name.split(' ')[0];
  const chartState = { loading: stats.loading, error: stats.error?.message, onRetry: stats.reload };

  // Until the company loads, the status saved at sign-in decides, so a pending supplier never sees the full dashboard flash.
  const canSell = company.data ? company.data.canSell : user.supplierStatus !== 'PENDING';
  if (!canSell) {
    return (
      <div className="flex flex-col gap-6">
        <title>Tableau de bord · Espace fournisseur SoukPro</title>
        <AdminPageHeader
          title={`Bonjour ${firstName}`}
          description={company.data ? `Bienvenue dans l’espace fournisseur de ${company.data.name}.` : 'Bienvenue dans votre espace fournisseur.'}
        />
        {company.data && <PendingApprovalPanel company={company.data} />}
      </div>
    );
  }

  const rejected = data?.kpis.rejectedProducts.value ?? 0;
  const pendingProducts = data?.kpis.pendingProducts.value ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <title>Tableau de bord · Espace fournisseur SoukPro</title>
      <AdminPageHeader
        title={`Bonjour ${firstName}`}
        description={company.data ? `Voici l’activité de ${company.data.name} sur SoukPro.` : 'Voici votre activité sur SoukPro.'}
        actions={
          <>
            {company.data && (
              <Button as={Link} to={`/fournisseurs/${company.data.id}`} variant="outline" size="sm" leftIcon={<ExternalLink className="h-4 w-4" />}>
                Ma page publique
              </Button>
            )}
            <Button as={Link} to={`${SUPPLIER_ROUTES.products}?nouveau=1`} size="sm" leftIcon={<PackagePlus className="h-4 w-4" />}>
              Ajouter un produit
            </Button>
          </>
        }
      />

      <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-label="Indicateurs clés">
        {KPIS.map(({ key, hint, ...kpi }) => (
          <StaggerItem as="li" key={key}>
            <AdminStatCard
              {...kpi}
              value={data?.kpis[key].value ?? 0}
              trend={data?.kpis[key].trend ?? undefined}
              hint={key === 'publishedProducts' && pendingProducts ? `${pendingProducts} en attente de validation` : hint}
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

      {rejected > 0 && (
        <div role="status" className="flex flex-wrap items-center gap-3 rounded-control border border-danger-100 bg-danger-50 px-4 py-3 text-small text-danger-700">
          <AlertTriangle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="min-w-0 flex-1">
            <span className="font-semibold">
              {rejected} produit{rejected > 1 ? 's' : ''} refusé{rejected > 1 ? 's' : ''} par SoukPro.
            </span>{' '}
            Lisez le motif, corrigez puis renvoyez {rejected > 1 ? 'les' : 'le'} pour validation.
          </p>
          <Button as={Link} to={`${SUPPLIER_ROUTES.products}?statut=REJECTED`} variant="outline" size="sm">
            Voir {rejected > 1 ? 'les produits' : 'le produit'}
          </Button>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <section aria-labelledby="orders-to-handle-title" className="flex min-w-0 flex-col gap-3 xl:col-span-2">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 id="orders-to-handle-title" className="text-h3 text-content">
                Commandes à traiter
              </h2>
              <p className="mt-0.5 text-small text-content-secondary">Les nouvelles d’abord, puis celles en cours, de la plus ancienne à la plus récente.</p>
            </div>
            <Button as={Link} to={SUPPLIER_ROUTES.orders} variant="ghost" size="sm">
              Toutes les commandes
            </Button>
          </div>
          <DataTable
            caption="Commandes à traiter"
            columns={columns}
            data={openOrders}
            loading={orders.loading}
            error={orders.error?.message}
            onRetry={orders.reload}
            pageSize={6}
            onRowClick={(order) => navigate(orderLink(order.id))}
            emptyState={{ icon: <Clock />, title: 'Rien à traiter pour le moment', description: 'Les nouvelles commandes des commerçants apparaîtront ici.' }}
          />
        </section>

        <ChartCard
          title="Mes commandes par statut"
          description="Toutes vos commandes, par étape."
          height="min-h-72"
          {...chartState}
          empty={data?.summary.total === 0}
          emptyDescription="Vos commandes apparaîtront ici dès la première."
          table={
            data && {
              caption: 'Mes commandes par statut',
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
          title="Chiffre d’affaires livré par mois"
          description={data ? `6 derniers mois, ${formatPriceRounded(data.ordersPerMonth.reduce((sum, month) => sum + month.revenue, 0))} au total.` : '6 derniers mois.'}
          className="xl:col-span-2"
          {...chartState}
          empty={data?.ordersPerMonth.every((month) => month.revenue === 0)}
          emptyDescription="Le chiffre d’affaires compte les commandes livrées."
          table={
            data && {
              caption: 'Chiffre d’affaires livré par mois',
              columns: [
                { key: 'label', header: 'Mois' },
                { key: 'orders', header: 'Commandes', align: 'end', format: formatNumber },
                { key: 'revenue', header: 'CA livré', align: 'end', format: formatPriceRounded },
              ],
              rows: data.ordersPerMonth,
            }
          }
        >
          {data && <MonthlyBarChart data={data.ordersPerMonth} dataKey="revenue" label="CA livré" money />}
        </ChartCard>

        <ChartCard
          title="Mes meilleurs produits"
          description="Classés par chiffre d’affaires livré."
          {...chartState}
          empty={!data?.topProducts.length}
          emptyDescription="Vos produits les plus vendus apparaîtront ici après les premières livraisons."
          table={
            data && {
              caption: 'Mes meilleurs produits',
              columns: [
                { key: 'name', header: 'Produit' },
                { key: 'units', header: 'Unités', align: 'end', format: formatNumber },
                { key: 'revenue', header: 'CA livré', align: 'end', format: formatPriceRounded },
              ],
              rows: data.topProducts,
            }
          }
        >
          {data && <RankingBarChart data={data.topProducts} dataKey="revenue" label="CA livré" money color={2} />}
        </ChartCard>
      </div>
    </div>
  );
}
