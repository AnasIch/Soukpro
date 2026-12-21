import { useSearchParams } from 'react-router-dom';
import { Ban, Receipt, ShoppingBasket, Users, Wallet } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { AdminStatCard } from 'components/admin/AdminStatCard';
import { ChartCard } from 'components/admin/ChartCard';
import { groupByStatus, MonthlyBarChart, OrdersByStatusChart, RankingBarChart, RegistrationsChart } from 'components/admin/charts';
import { Stagger, StaggerItem } from 'components/motion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'components/shadcn/select';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { getStatistics } from 'services/statsService';
import { formatNumber, formatPriceRounded } from 'utils/format';

const PERIOD_PARAM = 'periode';
const DAY = 24 * 60 * 60 * 1000;

/** `from(now)`: start of the period; it always ends now. */
const PERIODS = [
  { value: '30j', label: '30 derniers jours', from: (now) => new Date(now.getTime() - 30 * DAY) },
  { value: '3m', label: '3 derniers mois', from: (now) => new Date(now.getFullYear(), now.getMonth() - 2, 1) },
  { value: '6m', label: '6 derniers mois', from: (now) => new Date(now.getFullYear(), now.getMonth() - 5, 1) },
  { value: '12m', label: '12 derniers mois', from: (now) => new Date(now.getFullYear(), now.getMonth() - 11, 1) },
  { value: 'annee', label: 'Depuis le 1er janvier', from: (now) => new Date(now.getFullYear(), 0, 1) },
];
const DEFAULT_PERIOD = '6m';

const KPIS = [
  { key: 'revenue', label: 'Chiffre d’affaires livré', icon: Wallet, tone: 'success', format: 'money' },
  { key: 'orders', label: 'Commandes passées', icon: Receipt, tone: 'primary' },
  { key: 'averageOrder', label: 'Panier moyen livré', icon: ShoppingBasket, tone: 'accent', format: 'money' },
  { key: 'activeMerchants', label: 'Commerçants acheteurs', icon: Users, tone: 'info' },
  { key: 'closedRate', label: 'Refusées ou annulées', icon: Ban, tone: 'navy', format: 'percent', invertTrend: true },
];

const moneyColumn = { align: 'end', format: formatPriceRounded };
const countColumn = { align: 'end', format: formatNumber };

/** /admin/statistiques: revenue, orders and rankings over a chosen period, compared with the period before. */
export default function AdminStatisticsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const period = PERIODS.find((item) => item.value === searchParams.get(PERIOD_PARAM)) ?? PERIODS.find((item) => item.value === DEFAULT_PERIOD);

  const stats = useServiceQuery(() => {
    const now = new Date();
    return getStatistics({ from: period.from(now), to: now });
  }, [period.value]);
  const data = stats.data;
  const chartState = { loading: stats.loading, error: stats.error?.message, onRetry: stats.reload };
  const noOrders = data?.summary.total === 0;

  const setPeriod = (value) =>
    setSearchParams(
      (params) => {
        if (value === DEFAULT_PERIOD) params.delete(PERIOD_PARAM);
        else params.set(PERIOD_PARAM, value);
        return params;
      },
      { replace: true }
    );

  return (
    <div className="flex flex-col gap-6">
      <title>Statistiques · Administration SoukPro</title>
      <AdminPageHeader
        title="Statistiques"
        description="L’activité de la marketplace sur la période choisie, comparée à la période de même durée juste avant. Le chiffre d’affaires ne compte que les commandes livrées."
        actions={
          <Select value={period.value} onValueChange={setPeriod}>
            <SelectTrigger aria-label="Période" className="h-11 w-auto min-w-[12rem]">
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
        }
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

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Chiffre d’affaires livré par mois"
          description={data ? `${formatPriceRounded(data.summary.revenue)} sur ${formatNumber(data.summary.delivered)} commandes livrées.` : period.label}
          {...chartState}
          empty={data?.summary.delivered === 0}
          emptyDescription="Aucune commande livrée sur cette période."
          table={
            data && {
              caption: 'Chiffre d’affaires livré par mois',
              columns: [{ key: 'label', header: 'Mois' }, { key: 'revenue', header: 'CA livré', ...moneyColumn }],
              rows: data.perMonth,
            }
          }
        >
          {data && <MonthlyBarChart data={data.perMonth} dataKey="revenue" label="CA livré" money />}
        </ChartCard>

        <ChartCard
          title="Commandes par mois"
          description="Toutes les commandes passées, quel que soit leur statut."
          {...chartState}
          empty={noOrders}
          emptyDescription="Aucune commande sur cette période."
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
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          title="Commandes par statut"
          description="Où en sont les commandes de la période."
          height="min-h-72"
          {...chartState}
          empty={noOrders}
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
                { key: 'merchants', header: 'Commerçants', ...countColumn },
                { key: 'suppliers', header: 'Fournisseurs', ...countColumn },
              ],
              rows: data.registrationsPerMonth,
            }
          }
        >
          {data && <RegistrationsChart data={data.registrationsPerMonth} />}
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          title="Meilleurs fournisseurs"
          description="Classés par chiffre d’affaires livré."
          {...chartState}
          empty={!data?.topSuppliers.length}
          emptyDescription="Aucune commande sur cette période."
          table={
            data && {
              caption: 'Meilleurs fournisseurs',
              columns: [
                { key: 'name', header: 'Fournisseur' },
                { key: 'orders', header: 'Commandes', ...countColumn },
                { key: 'revenue', header: 'CA livré', ...moneyColumn },
              ],
              rows: data.topSuppliers,
            }
          }
        >
          {data && <RankingBarChart data={data.topSuppliers} dataKey="revenue" label="CA livré" money />}
        </ChartCard>

        <ChartCard
          title="Meilleures catégories"
          description="Chiffre d’affaires livré par catégorie de produit."
          {...chartState}
          empty={!data?.topCategories.length}
          emptyDescription="Aucune commande livrée sur cette période."
          table={
            data && {
              caption: 'Meilleures catégories',
              columns: [
                { key: 'name', header: 'Catégorie' },
                { key: 'units', header: 'Unités', ...countColumn },
                { key: 'revenue', header: 'CA livré', ...moneyColumn },
              ],
              rows: data.topCategories,
            }
          }
        >
          {data && <RankingBarChart data={data.topCategories} dataKey="revenue" label="CA livré" money color={2} />}
        </ChartCard>

        <ChartCard
          title="Commandes par ville"
          description="Ville de livraison du commerçant."
          {...chartState}
          empty={noOrders}
          emptyDescription="Aucune commande sur cette période."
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
