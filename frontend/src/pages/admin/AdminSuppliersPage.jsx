import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BadgeCheck, CircleX, Eye, Inbox, PauseCircle, PlayCircle } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { DataTable } from 'components/admin/DataTable';
import { MoneyText } from 'components/admin/MoneyText';
import { SupplierDecisionDialog } from 'components/admin/SupplierDecisionDialogs';
import { SupplierDetailsSheet } from 'components/admin/SupplierDetailsSheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/shadcn/tabs';
import { SupplierLogo } from 'components/supplier/SupplierLogo';
import { StatusBadge } from 'components/ui';
import { SUPPLIER_STATUSES, SUPPLIER_STATUS_ORDER } from 'data/accountStatuses';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { listSuppliers } from 'services/supplierService';
import { formatDate, formatNumber } from 'utils/format';

const ALL = 'tous';
const STATUS_PARAM = 'statut';
const DETAILS_PARAM = 'fournisseur';

const TAB_LABELS = { PENDING: 'En attente', APPROVED: 'Approuvés', REJECTED: 'Rejetés', SUSPENDED: 'Suspendus' };

const columns = [
  {
    accessorKey: 'name',
    header: 'Fournisseur',
    cell: ({ row }) => (
      <div className="flex min-w-[12rem] items-center gap-3">
        <SupplierLogo supplier={row.original} size="sm" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-content">{row.original.name}</p>
          <p className="truncate text-meta text-content-muted">{row.original.city}</p>
        </div>
      </div>
    ),
  },
  { accessorKey: 'businessCategoryName', header: 'Activité', meta: { hideBelow: 'lg' }, cell: ({ row }) => row.original.businessCategoryName || '—' },
  { accessorKey: 'contactName', header: 'Responsable', meta: { hideBelow: 'lg' } },
  {
    accessorKey: 'productCount',
    header: 'Produits',
    meta: { align: 'end', hideBelow: 'md' },
    cell: ({ row }) => (
      <span className="tabular-nums" title="Visibles / total">
        {formatNumber(row.original.publicProductCount)} / {formatNumber(row.original.productCount)}
      </span>
    ),
  },
  { accessorKey: 'orderCount', header: 'Commandes', meta: { align: 'end', hideBelow: 'md' }, cell: ({ row }) => formatNumber(row.original.orderCount) },
  { accessorKey: 'revenue', header: 'CA livré', meta: { align: 'end', hideBelow: 'sm' }, cell: ({ row }) => <MoneyText value={row.original.revenue} /> },
  { accessorKey: 'status', header: 'Statut', cell: ({ row }) => <StatusBadge kind="supplier" status={row.original.status} /> },
  {
    accessorKey: 'createdAt',
    header: 'Demande',
    meta: { hideBelow: 'sm' },
    cell: ({ row }) => <time dateTime={row.original.createdAt}>{formatDate(row.original.createdAt)}</time>,
  },
];

const searchText = (supplier) =>
  `${supplier.name} ${supplier.city} ${supplier.contactName ?? ''} ${supplier.email ?? ''} ${supplier.businessCategoryName ?? ''}`;

const EMPTY = {
  PENDING: { icon: <Inbox />, title: 'Aucune demande en attente', description: 'Les nouvelles inscriptions de fournisseurs apparaîtront ici.' },
  APPROVED: { title: 'Aucun fournisseur approuvé' },
  REJECTED: { title: 'Aucune demande rejetée' },
  SUSPENDED: { title: 'Aucun fournisseur suspendu' },
  [ALL]: { title: 'Aucun fournisseur' },
};

/** /admin/fournisseurs: registration requests and supplier accounts. */
export default function AdminSuppliersPage() {
  const { data, loading, error, reload } = useServiceQuery(listSuppliers);
  const [decision, setDecision] = useState(null); // { supplier, action }
  const [searchParams, setSearchParams] = useSearchParams();

  const statusParam = searchParams.get(STATUS_PARAM);
  const status = SUPPLIER_STATUSES[statusParam] ? statusParam : ALL;

  const setParam = (key, value) =>
    setSearchParams(
      (params) => {
        if (value) params.set(key, value);
        else params.delete(key);
        return params;
      },
      { replace: true }
    );

  const counts = useMemo(() => {
    const result = { [ALL]: data?.length ?? 0 };
    SUPPLIER_STATUS_ORDER.forEach((key) => {
      result[key] = data?.filter((supplier) => supplier.status === key).length ?? 0;
    });
    return result;
  }, [data]);

  const rows = useMemo(() => {
    if (status === ALL) return data;
    const filtered = data?.filter((supplier) => supplier.status === status);
    // Requests are handled first come, first served.
    return status === 'PENDING' ? filtered?.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : filtered;
  }, [data, status]);

  const details = data?.find((supplier) => supplier.id === searchParams.get(DETAILS_PARAM)) ?? null;
  const decide = (supplier, action) => setDecision({ supplier, action });

  const rowActions = (supplier) => [
    { label: 'Voir la fiche', icon: Eye, onSelect: () => setParam(DETAILS_PARAM, supplier.id) },
    supplier.status === 'PENDING' && { label: 'Approuver', icon: BadgeCheck, separatorBefore: true, onSelect: () => decide(supplier, 'approve') },
    supplier.status === 'PENDING' && { label: 'Rejeter', icon: CircleX, variant: 'destructive', onSelect: () => decide(supplier, 'reject') },
    supplier.status === 'APPROVED' && {
      label: 'Suspendre',
      icon: PauseCircle,
      variant: 'destructive',
      separatorBefore: true,
      onSelect: () => decide(supplier, 'suspend'),
    },
    supplier.status === 'SUSPENDED' && { label: 'Réactiver', icon: PlayCircle, separatorBefore: true, onSelect: () => decide(supplier, 'reactivate') },
  ];

  const tabs = [...SUPPLIER_STATUS_ORDER.map((key) => ({ value: key, label: TAB_LABELS[key] })), { value: ALL, label: 'Tous' }];

  return (
    <div className="flex flex-col gap-6">
      <title>Demandes fournisseurs · Administration SoukPro</title>
      <Tabs value={status} onValueChange={(value) => setParam(STATUS_PARAM, value === ALL ? null : value)} className="flex flex-col gap-6">
        <AdminPageHeader
          title="Demandes fournisseurs"
          description="Validez les inscriptions et gérez les comptes fournisseurs. Seuls les fournisseurs approuvés apparaissent dans le catalogue."
        >
          <TabsList aria-label="Filtrer par statut" className="self-start">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} disabled={loading}>
                {tab.label}
                {!loading && (
                  <span
                    className={
                      tab.value === 'PENDING' && counts.PENDING > 0
                        ? 'rounded-full bg-accent px-1.5 text-meta font-semibold tabular-nums text-navy'
                        : 'rounded-full bg-surface-muted px-1.5 text-meta tabular-nums text-content-secondary'
                    }
                  >
                    {formatNumber(counts[tab.value])}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </AdminPageHeader>

        <TabsContent value={status} className="mt-0">
          {/* key: each tab starts with its own sorting and first page. */}
          <DataTable
            key={status}
            caption={status === ALL ? 'Tous les fournisseurs' : `Fournisseurs : ${TAB_LABELS[status].toLowerCase()}`}
            columns={columns}
            data={rows}
            loading={loading}
            error={error?.message}
            onRetry={reload}
            getSearchText={searchText}
            searchPlaceholder="Nom, ville, responsable, email…"
            rowActions={rowActions}
            getRowLabel={(supplier) => supplier.name}
            onRowClick={(supplier) => setParam(DETAILS_PARAM, supplier.id)}
            initialSorting={status === 'PENDING' ? [] : [{ id: 'createdAt', desc: true }]}
            emptyState={EMPTY[status]}
          />
        </TabsContent>
      </Tabs>

      <SupplierDetailsSheet
        supplier={details}
        open={Boolean(details)}
        onOpenChange={(open) => !open && setParam(DETAILS_PARAM, null)}
        onAction={(action) => decide(details, action)}
      />
      <SupplierDecisionDialog decision={decision} onClose={() => setDecision(null)} />
    </div>
  );
}
