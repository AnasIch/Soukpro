// Development-only demo of the dashboard components (StatCard, DataTable,
// StatusBadge, DashboardTopbar). Demo data from data/dashboard.js.
import { useState } from 'react';
import { Package, Receipt, Store, Wallet } from 'lucide-react';
import { DashboardTopbar } from 'components/layout/DashboardTopbar';
import { Button, DataTable, StatCard, StatusBadge } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { demoOrders, demoStats } from 'data/dashboard';
import { ORDER_STATUS_ORDER } from 'data/orderStatuses';
import { formatPrice } from 'utils/format';

const statIcons = [<Receipt />, <Wallet />, <Store />, <Package />];

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });

const columns = [
  { key: 'id', header: 'Commande', sortable: true, cell: (row) => <span className="font-semibold tabular-nums">{row.id}</span> },
  { key: 'client', header: 'Client', sortable: true },
  { key: 'supplier', header: 'Fournisseur', sortable: true, hideBelow: 'md' },
  { key: 'date', header: 'Date', sortable: true, hideBelow: 'lg', cell: (row) => dateFormatter.format(new Date(row.date)) },
  {
    key: 'status',
    header: 'Statut',
    sortable: true,
    sortValue: (row) => ORDER_STATUS_ORDER.indexOf(row.status),
    cell: (row) => <StatusBadge status={row.status} />,
  },
  { key: 'total', header: 'Total', sortable: true, align: 'end', cell: (row) => <span className="font-semibold tabular-nums">{formatPrice(row.total)}</span> },
];

export function DashboardPreview() {
  const toast = useToast();
  const [state, setState] = useState('ready'); // ready | loading | empty | error

  return (
    <div className="space-y-8">
      <div className="overflow-hidden rounded-card border border-line bg-surface">
        <DashboardTopbar
          title="Tableau de bord"
          description="Démo : vue d’ensemble de la marketplace"
          onMenuClick={() => toast.info('Menu', { description: 'Ouvre la barre latérale (Sheet) sous lg.' })}
          onSearch={(query) => toast.info('Recherche', { description: `« ${query} »` })}
          notifications={3}
          user={{ name: 'Admin Démo', role: 'Administrateur' }}
          onSettings={() => toast.info('Paramètres')}
          onLogout={() => toast.info('Déconnexion')}
          className="static"
        />
        <div className="grid gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
          {demoStats.map((stat, i) => (
            <StatCard key={stat.label} {...stat} icon={statIcons[i]} loading={state === 'loading'} />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="État du tableau">
          {[
            ['ready', 'Données'],
            ['loading', 'Chargement'],
            ['empty', 'Vide'],
            ['error', 'Erreur'],
          ].map(([value, label]) => (
            <Button key={value} size="sm" variant={state === value ? 'primary' : 'outline'} aria-pressed={state === value} onClick={() => setState(value)}>
              {label}
            </Button>
          ))}
        </div>
        <DataTable
          key={state}
          caption="Dernières commandes (démo)"
          showCaption
          columns={columns}
          rows={state === 'empty' ? [] : demoOrders}
          loading={state === 'loading'}
          error={state === 'error' ? 'Le serveur ne répond pas (démo).' : undefined}
          onRetry={() => setState('ready')}
          defaultSort={{ key: 'date', direction: 'desc' }}
          emptyState={{ title: 'Aucune commande', description: 'Les commandes de vos clients apparaîtront ici.' }}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {ORDER_STATUS_ORDER.map((status) => (
          <StatusBadge key={status} status={status} size="md" />
        ))}
      </div>
    </div>
  );
}
