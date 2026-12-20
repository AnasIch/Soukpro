// Development-only showcase of the admin building blocks (components/admin),
// rendered in /design-system. Figures come from data/dashboard.js (demo).
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Label, Line, LineChart, Pie, PieChart, XAxis, YAxis } from 'recharts';
import { BadgeCheck, CircleX, Download, PauseCircle, PlayCircle } from 'lucide-react';
import {
  AdminPageHeader,
  AdminStatCard,
  ChartCard,
  ConfirmDialog,
  DataTable,
  MoneyText,
} from 'components/admin';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartAnimation,
} from 'components/shadcn/chart';
import { Badge, Button, StatusBadge } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { SUPPLIER_STATUSES, SUPPLIER_STATUS_ORDER, USER_STATUS_ORDER } from 'data/accountStatuses';
import { adminPreview } from 'data/dashboard';
import { ORDER_STATUS_ORDER } from 'data/orderStatuses';
import { formatDate, formatNumber } from 'utils/format';

const series = (n) => `rgb(var(--color-chart-${n}))`;

const ordersConfig = { orders: { label: 'Commandes', color: series(1) } };
const registrationsConfig = {
  merchants: { label: 'Commerçants', color: series(1) },
  suppliers: { label: 'Fournisseurs', color: series(2) },
};
const statusConfig = Object.fromEntries(
  adminPreview.ordersByStatus.map((item, index) => [item.status, { label: item.label, color: series(index + 1) }])
);

const STATES = ['données', 'chargement', 'vide', 'erreur'];

export function AdminPreview() {
  const toast = useToast();
  const animation = useChartAnimation();
  const [state, setState] = useState('données');
  const [rows, setRows] = useState(adminPreview.suppliers);
  const [pending, setPending] = useState(null); // { row, action }

  const loading = state === 'chargement';
  const error = state === 'erreur' ? 'Le serveur de démonstration ne répond pas.' : null;
  const data = state === 'vide' ? [] : rows;
  const totalOrders = adminPreview.ordersByStatus.reduce((sum, item) => sum + item.count, 0);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Fournisseur',
        cell: ({ row }) => <span className="font-medium text-content">{row.original.name}</span>,
      },
      { accessorKey: 'city', header: 'Ville', meta: { hideBelow: 'md' } },
      {
        accessorKey: 'status',
        header: 'Statut',
        sortingFn: (a, b) =>
          SUPPLIER_STATUS_ORDER.indexOf(a.original.status) - SUPPLIER_STATUS_ORDER.indexOf(b.original.status),
        cell: ({ row }) => <StatusBadge kind="supplier" status={row.original.status} />,
      },
      { accessorKey: 'products', header: 'Produits', meta: { align: 'end', hideBelow: 'sm' } },
      {
        accessorKey: 'total',
        header: 'Ventes livrées',
        meta: { align: 'end' },
        cell: ({ row }) => <MoneyText value={row.original.total} />,
      },
      {
        accessorKey: 'createdAt',
        header: 'Inscription',
        meta: { hideBelow: 'lg' },
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
    ],
    []
  );

  const actionsFor = (row) => [
    row.status === 'PENDING' && { label: 'Approuver', icon: BadgeCheck, onSelect: () => setPending({ row, action: 'approve' }) },
    row.status === 'PENDING' && {
      label: 'Rejeter',
      icon: CircleX,
      variant: 'destructive',
      onSelect: () => setPending({ row, action: 'reject' }),
    },
    row.status === 'APPROVED' && {
      label: 'Suspendre',
      icon: PauseCircle,
      variant: 'destructive',
      onSelect: () => setPending({ row, action: 'suspend' }),
    },
    row.status === 'SUSPENDED' && { label: 'Réactiver', icon: PlayCircle, onSelect: () => setPending({ row, action: 'reactivate' }) },
  ];

  const ACTIONS = {
    approve: { title: 'Approuver ce fournisseur ?', confirm: 'Approuver', tone: 'primary', next: 'APPROVED', done: 'Fournisseur approuvé' },
    reject: { title: 'Rejeter cette demande ?', confirm: 'Rejeter', tone: 'danger', next: 'REJECTED', done: 'Demande rejetée' },
    suspend: { title: 'Suspendre ce fournisseur ?', confirm: 'Suspendre', tone: 'danger', next: 'SUSPENDED', done: 'Fournisseur suspendu' },
    reactivate: { title: 'Réactiver ce fournisseur ?', confirm: 'Réactiver', tone: 'primary', next: 'APPROVED', done: 'Fournisseur réactivé' },
  };
  const current = pending && ACTIONS[pending.action];

  const confirmAction = () =>
    new Promise((resolve) => setTimeout(resolve, 600)).then(() => {
      setRows((list) => list.map((item) => (item.id === pending.row.id ? { ...item, status: current.next } : item)));
      toast.success(current.done, { description: pending.row.name });
    });

  return (
    <div className="flex flex-col gap-8 rounded-card bg-surface p-4 ring-1 ring-line sm:p-6">
      <AdminPageHeader
        breadcrumbs={[{ label: 'Administration', to: '/design-system' }, { label: 'Tableau de bord' }]}
        title="Tableau de bord"
        description="Vue d’ensemble de la marketplace : comptes, catalogue et commandes."
        actions={
          <>
            <Badge variant="accent">Données de démonstration</Badge>
            <Button variant="outline" size="sm" leftIcon={<Download className="h-4 w-4" />}>
              Exporter en CSV
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {adminPreview.stats.map((stat) => (
          <AdminStatCard key={stat.label} {...stat} loading={loading} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Commandes par mois"
          description="Toutes les commandes passées, 6 derniers mois."
          loading={loading}
          error={error}
          onRetry={() => setState('données')}
          empty={state === 'vide'}
          table={{
            caption: 'Commandes par mois',
            columns: [
              { key: 'month', header: 'Mois' },
              { key: 'orders', header: 'Commandes', align: 'end', format: formatNumber },
            ],
            rows: adminPreview.ordersPerMonth,
          }}
        >
          <ChartContainer config={ordersConfig} className="aspect-auto h-full w-full">
            <BarChart data={adminPreview.ordersPerMonth} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={36} />
              <ChartTooltip cursor content={<ChartTooltipContent />} />
              <Bar dataKey="orders" fill="var(--color-orders)" radius={[4, 4, 0, 0]} maxBarSize={36} {...animation} />
            </BarChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="Nouvelles inscriptions"
          description="Commerçants et fournisseurs inscrits chaque mois."
          loading={loading}
          error={error}
          onRetry={() => setState('données')}
          empty={state === 'vide'}
          table={{
            caption: 'Nouvelles inscriptions par mois',
            columns: [
              { key: 'month', header: 'Mois' },
              { key: 'merchants', header: 'Commerçants', align: 'end' },
              { key: 'suppliers', header: 'Fournisseurs', align: 'end' },
            ],
            rows: adminPreview.registrationsPerMonth,
          }}
        >
          <ChartContainer config={registrationsConfig} className="aspect-auto h-full w-full">
            <LineChart data={adminPreview.registrationsPerMonth} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickLine={false} axisLine={false} allowDecimals={false} width={36} />
              <ChartTooltip cursor content={<ChartTooltipContent indicator="line" />} />
              <ChartLegend content={<ChartLegendContent />} />
              {Object.keys(registrationsConfig).map((key) => (
                <Line
                  key={key}
                  dataKey={key}
                  type="monotone"
                  stroke={`var(--color-${key})`}
                  strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                  {...animation}
                />
              ))}
            </LineChart>
          </ChartContainer>
        </ChartCard>

        <ChartCard
          title="Commandes par statut"
          description="Répartition de toutes les commandes."
          className="lg:col-span-2"
          height="h-auto"
          loading={loading}
          error={error}
          onRetry={() => setState('données')}
          empty={state === 'vide'}
          table={{
            caption: 'Commandes par statut',
            columns: [
              { key: 'label', header: 'Statut' },
              { key: 'count', header: 'Commandes', align: 'end' },
            ],
            rows: adminPreview.ordersByStatus,
          }}
        >
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-12">
            <ChartContainer config={statusConfig} className="aspect-square h-56 w-56">
              <PieChart>
                <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="status" />} />
                <Pie
                  data={adminPreview.ordersByStatus}
                  dataKey="count"
                  nameKey="status"
                  innerRadius="62%"
                  outerRadius="100%"
                  stroke="rgb(var(--color-surface-raised))"
                  strokeWidth={2}
                  {...animation}
                >
                  {adminPreview.ordersByStatus.map((item) => (
                    <Cell key={item.status} fill={`var(--color-${item.status})`} />
                  ))}
                  <Label
                    content={({ viewBox }) =>
                      viewBox?.cx ? (
                        <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                          <tspan x={viewBox.cx} y={viewBox.cy - 6} className="fill-content text-h2 font-bold">
                            {formatNumber(totalOrders)}
                          </tspan>
                          <tspan x={viewBox.cx} y={viewBox.cy + 16} className="fill-content-muted text-meta">
                            commandes
                          </tspan>
                        </text>
                      ) : null
                    }
                  />
                </Pie>
              </PieChart>
            </ChartContainer>
            <ul className="grid w-full max-w-xs gap-2">
              {adminPreview.ordersByStatus.map((item) => (
                <li key={item.status} className="flex items-center gap-2.5 text-small">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: statusConfig[item.status].color }} aria-hidden="true" />
                  <span className="text-content-secondary">{item.label}</span>
                  <span className="ms-auto font-semibold tabular-nums text-content">{formatNumber(item.count)}</span>
                  <span className="w-12 text-end tabular-nums text-content-muted">
                    {Math.round((item.count / totalOrders) * 100)} %
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ChartCard>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-label text-content-secondary">État de démonstration :</span>
          {STATES.map((name) => (
            <Button key={name} size="sm" variant={state === name ? 'secondary' : 'ghost'} aria-pressed={state === name} onClick={() => setState(name)}>
              {name}
            </Button>
          ))}
        </div>
        <DataTable
          caption="Fournisseurs (démonstration)"
          columns={columns}
          data={data}
          loading={loading}
          error={error}
          onRetry={() => setState('données')}
          getSearchText={(row) => `${row.name} ${row.city}`}
          searchPlaceholder="Rechercher un fournisseur ou une ville"
          filters={[
            {
              columnId: 'status',
              label: 'Statut',
              options: SUPPLIER_STATUS_ORDER.map((value) => ({ value, label: SUPPLIER_STATUSES[value].label })),
            },
          ]}
          rowActions={actionsFor}
          initialSorting={[{ id: 'createdAt', desc: true }]}
          pageSize={5}
          emptyState={{ title: 'Aucun fournisseur', description: 'Les demandes d’inscription apparaîtront ici.' }}
        />
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-h3">Statuts</h3>
        <div className="flex flex-wrap gap-2">
          {ORDER_STATUS_ORDER.map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {SUPPLIER_STATUS_ORDER.map((status) => (
            <StatusBadge key={status} kind="supplier" status={status} />
          ))}
          {USER_STATUS_ORDER.map((status) => (
            <StatusBadge key={status} kind="user" status={status} />
          ))}
        </div>
        <p className="text-small text-content-secondary">
          MoneyText : <MoneyText value={12480.5} className="font-semibold text-content" /> · arrondi :{' '}
          <MoneyText value={12480.5} rounded className="font-semibold text-content" />
        </p>
      </div>

      {current && (
        <ConfirmDialog
          open={Boolean(pending)}
          onOpenChange={(open) => !open && setPending(null)}
          title={current.title}
          description={`${pending.row.name} (${pending.row.city}). Démonstration : rien n’est enregistré.`}
          confirmLabel={current.confirm}
          tone={current.tone}
          onConfirm={confirmAction}
        />
      )}
    </div>
  );
}
