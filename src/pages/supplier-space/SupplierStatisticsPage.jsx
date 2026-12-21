import { Ban, Receipt, ShoppingBasket, Users, Wallet } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { AdminStatCard } from 'components/admin/AdminStatCard';
import { ChartCard } from 'components/admin/ChartCard';
import { groupByStatus, MonthlyBarChart, OrdersByStatusChart, RankingBarChart } from 'components/admin/charts';
import { PeriodSelect } from 'components/admin/PeriodSelect';
import { Stagger, StaggerItem } from 'components/motion';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { useStatisticsPeriod } from 'hooks/useStatisticsPeriod';
import { getMySupplierStatistics } from 'services/statsService';
import { formatNumber, formatPriceRounded } from 'utils/format';

const KPIS = [
  { key: 'revenue', label: 'Chiffre d’affaires livré', icon: Wallet, tone: 'success', format: 'money' },
  { key: 'orders', label: 'Commandes reçues', icon: Receipt, tone: 'primary' },
  { key: 'averageOrder', label: 'Panier moyen livré', icon: ShoppingBasket, tone: 'accent', format: 'money' },
  { key: 'activeMerchants', label: 'Clients commerçants', icon: Users, tone: 'info' },
  { key: 'closedRate', label: 'Refusées ou annulées', icon: Ban, tone: 'navy', format: 'percent', invertTrend: true },
];

const moneyColumn = { align: 'end', format: formatPriceRounded };
const countColumn = { align: 'end', format: formatNumber };
const EMPTY = 'Aucune commande sur cette période.';

/** /espace-fournisseur/statistiques: the supplier's sales over a chosen period, compared with the period before. */
export default function SupplierStatisticsPage() {
  const { period, setPeriod } = useStatisticsPeriod();
  const stats = useServiceQuery(() => {
    const now = new Date();
    return getMySupplierStatistics({ from: period.from(now), to: now });
  }, [period.value]);
  const data = stats.data;
  const chartState = { loading: stats.loading, error: stats.error?.message, onRetry: stats.reload };
  const noOrders = data?.summary.total === 0;

  return (
    <div className="flex flex-col gap-6">
      <title>Statistiques · Espace fournisseur SoukPro</title>
      <AdminPageHeader
        title="Statistiques"
        description="Vos ventes sur la période choisie, comparées à la période de même durée juste avant. Le chiffre d’affaires ne compte que les commandes livrées."
        actions={<PeriodSelect value={period.value} onChange={setPeriod} />}
      />

      <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5" aria-label="Indicateurs de la période">
        {KPIS.map(({ key, ...kpi }) => (
          <StaggerItem as="li" key={key}>
            <AdminStatCard
              {...kpi}
              value={data?.figures[key].value ?? 0}
              trend={data?.figures[key].trend ?? undefined}
              trendLabel="vs période précédente"
              loading={stats.loading}
              className="h-full"
            />
          </StaggerItem>
        ))}
      </Stagger>

      {stats.error && !data && (
        <p role="alert" className="rounded-control bg-danger-50 px-4 py-3 text-small text-danger-700">
          Les statistiques n’ont pas pu être chargées : {stats.error.message}{' '}
          <button type="button" onClick={stats.reload} className="focus-ring rounded-inner font-semibold underline">
            Réessayer
          </button>
        </p>
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          title="Chiffre d’affaires livré par mois"
          description={data ? `${formatPriceRounded(data.summary.revenue)} sur ${formatNumber(data.summary.delivered)} commandes livrées.` : period.label}
          className="xl:col-span-2"
          {...chartState}
          empty={data?.summary.delivered === 0}
          emptyDescription="Aucune commande livrée sur cette période."
          table={
            data && {
              caption: 'Chiffre d’affaires livré par mois',
              columns: [
                { key: 'label', header: 'Mois' },
                { key: 'orders', header: 'Commandes', ...countColumn },
                { key: 'revenue', header: 'CA livré', ...moneyColumn },
              ],
              rows: data.perMonth,
            }
          }
        >
          {data && <MonthlyBarChart data={data.perMonth} dataKey="revenue" label="CA livré" money />}
        </ChartCard>

        <ChartCard
          title="Commandes par statut"
          description="Où en sont les commandes de la période."
          height="min-h-72"
          {...chartState}
          empty={noOrders}
          emptyDescription={EMPTY}
          table={
            data && {
              caption: 'Commandes par statut',
              columns: [{ key: 'label', header: 'Statut' }, { key: 'count', header: 'Commandes', ...countColumn }],
              rows: [...data.ordersByStatus, ...groupByStatus(data.ordersByStatus).map((group) => ({ ...group, label: `Total ${group.label.toLowerCase()}` }))],
            }
          }
        >
          {data && <OrdersByStatusChart byStatus={data.ordersByStatus} />}
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Mes meilleurs produits"
          description="Classés par chiffre d’affaires livré."
          height="h-80"
          {...chartState}
          empty={!data?.topProducts.length}
          emptyDescription="Aucune commande livrée sur cette période."
          table={
            data && {
              caption: 'Mes meilleurs produits',
              columns: [
                { key: 'name', header: 'Produit' },
                { key: 'units', header: 'Unités', ...countColumn },
                { key: 'revenue', header: 'CA livré', ...moneyColumn },
              ],
              rows: data.topProducts,
            }
          }
        >
          {data && <RankingBarChart data={data.topProducts} dataKey="revenue" label="CA livré" money color={2} />}
        </ChartCard>

        <ChartCard
          title="Mes meilleurs clients"
          description="Commerçants classés par chiffre d’affaires livré."
          height="h-80"
          {...chartState}
          empty={noOrders}
          emptyDescription={EMPTY}
          table={
            data && {
              caption: 'Mes meilleurs clients',
              columns: [
                { key: 'name', header: 'Commerçant' },
                { key: 'city', header: 'Ville' },
                { key: 'orders', header: 'Commandes', ...countColumn },
                { key: 'revenue', header: 'CA livré', ...moneyColumn },
              ],
              rows: data.topMerchants,
            }
          }
        >
          {data && <RankingBarChart data={data.topMerchants} dataKey="revenue" label="CA livré" money color={1} />}
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          title="Commandes par mois"
          description="Toutes les commandes reçues, quel que soit leur statut."
          className="xl:col-span-2"
          {...chartState}
          empty={noOrders}
          emptyDescription={EMPTY}
          table={
            data && {
              caption: 'Commandes par mois',
              columns: [{ key: 'label', header: 'Mois' }, { key: 'orders', header: 'Commandes', ...countColumn }],
              rows: data.perMonth,
            }
          }
        >
          {data && <MonthlyBarChart data={data.perMonth} />}
        </ChartCard>

        <ChartCard
          title="Commandes par ville"
          description="Ville de livraison des commerçants."
          {...chartState}
          empty={noOrders}
          emptyDescription={EMPTY}
          table={
            data && {
              caption: 'Commandes par ville',
              columns: [{ key: 'city', header: 'Ville' }, { key: 'orders', header: 'Commandes', ...countColumn }],
              rows: data.ordersByCity,
            }
          }
        >
          {data && <RankingBarChart data={data.ordersByCity} dataKey="orders" nameKey="city" label="Commandes" color={3} />}
        </ChartCard>
      </div>
    </div>
  );
}
