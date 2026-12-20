import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Eye, PauseCircle, PlayCircle, Trash2, Users } from 'lucide-react';
import { AccountStatusDialog } from 'components/admin/AccountStatusDialog';
import { canDelete, canReactivate, canSuspend } from 'components/admin/accountActions';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { DataTable } from 'components/admin/DataTable';
import { RoleBadge } from 'components/admin/RoleBadge';
import { UserAvatar } from 'components/admin/UserAvatar';
import { UserDetailsSheet } from 'components/admin/UserDetailsSheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/shadcn/tabs';
import { StatusBadge } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { USER_ROLES, USER_ROLE_ORDER, USER_STATUSES, USER_STATUS_ORDER } from 'data/accountStatuses';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { listUsers } from 'services/userService';
import { formatDate, formatNumber } from 'utils/format';

const ALL = 'tous';
const DETAILS_PARAM = 'compte';

const columns = [
  {
    accessorKey: 'name',
    header: 'Utilisateur',
    cell: ({ row }) => (
      <div className="flex min-w-[12rem] items-center gap-3">
        <UserAvatar name={row.original.name} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-content">{row.original.name}</p>
          <p className="truncate text-meta text-content-muted">{row.original.email}</p>
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'role',
    header: 'Rôle',
    sortingFn: (a, b) => USER_ROLE_ORDER.indexOf(a.original.role) - USER_ROLE_ORDER.indexOf(b.original.role),
    cell: ({ row }) => <RoleBadge role={row.original.role} />,
  },
  { accessorKey: 'businessName', header: 'Commerce / entreprise', meta: { hideBelow: 'md' }, cell: ({ row }) => row.original.businessName || '—' },
  { accessorKey: 'city', header: 'Ville', meta: { hideBelow: 'lg' } },
  {
    accessorKey: 'status',
    header: 'Statut',
    cell: ({ row }) => (
      <div className="flex flex-wrap gap-1.5">
        <StatusBadge kind="user" status={row.original.status} />
        {['PENDING', 'REJECTED'].includes(row.original.supplierStatus) && (
          <StatusBadge kind="supplier" status={row.original.supplierStatus} />
        )}
      </div>
    ),
  },
  {
    accessorKey: 'createdAt',
    header: 'Inscription',
    meta: { hideBelow: 'sm' },
    cell: ({ row }) => <time dateTime={row.original.createdAt}>{formatDate(row.original.createdAt)}</time>,
  },
];

const statusFilter = {
  columnId: 'status',
  label: 'Statut',
  options: USER_STATUS_ORDER.map((value) => ({ value, label: USER_STATUSES[value].label })),
};

const searchText = (user) => `${user.name} ${user.email} ${user.businessName ?? ''} ${user.city ?? ''} ${user.phone ?? ''}`;

/** /admin/utilisateurs: every account, by role; details, suspend and reactivate. */
export default function AdminUsersPage() {
  const { user: actor } = useAuth();
  const { data, loading, error, reload } = useServiceQuery(listUsers);
  const [role, setRole] = useState(ALL);
  const [pending, setPending] = useState(null); // { user, action }
  const [searchParams, setSearchParams] = useSearchParams();

  const counts = useMemo(() => {
    const result = { [ALL]: data?.length ?? 0 };
    USER_ROLE_ORDER.forEach((key) => {
      result[key] = data?.filter((user) => user.role === key).length ?? 0;
    });
    return result;
  }, [data]);

  const rows = useMemo(() => (role === ALL ? data : data?.filter((user) => user.role === role)), [data, role]);

  const detailsId = searchParams.get(DETAILS_PARAM);
  const details = data?.find((user) => user.id === detailsId) ?? null;
  const openDetails = (user) =>
    setSearchParams(
      (params) => {
        params.set(DETAILS_PARAM, user.id);
        return params;
      },
      { replace: true }
    );
  const closeDetails = () =>
    setSearchParams(
      (params) => {
        params.delete(DETAILS_PARAM);
        return params;
      },
      { replace: true }
    );

  const rowActions = (user) => [
    { label: 'Voir la fiche', icon: Eye, onSelect: () => openDetails(user) },
    canSuspend(actor, user) && {
      label: 'Suspendre',
      icon: PauseCircle,
      variant: 'destructive',
      separatorBefore: true,
      onSelect: () => setPending({ user, action: 'suspend' }),
    },
    canReactivate(user) && {
      label: 'Réactiver',
      icon: PlayCircle,
      separatorBefore: true,
      onSelect: () => setPending({ user, action: 'reactivate' }),
    },
    canDelete(actor, user) && {
      label: 'Supprimer le compte',
      icon: Trash2,
      variant: 'destructive',
      separatorBefore: true,
      onSelect: () => setPending({ user, action: 'delete' }),
    },
  ];

  const tabs = [
    { value: ALL, label: 'Tous' },
    ...USER_ROLE_ORDER.map((key) => ({ value: key, label: USER_ROLES[key].plural })),
  ];

  return (
    <div className="flex flex-col gap-6">
      <title>Utilisateurs · Administration SoukPro</title>
      <Tabs value={role} onValueChange={setRole} className="flex flex-col gap-6">
        <AdminPageHeader
          title="Utilisateurs"
          description="Les comptes commerçants, fournisseurs et administrateurs. Suspendez un compte pour bloquer sa connexion, supprimez-le pour l’effacer."
        >
          <TabsList aria-label="Filtrer par rôle" className="self-start">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} disabled={loading}>
                {tab.label}
                {!loading && (
                  <span className="rounded-full bg-surface-muted px-1.5 text-meta tabular-nums text-content-secondary">
                    {formatNumber(counts[tab.value])}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </AdminPageHeader>

        <TabsContent value={role} className="mt-0">
          <DataTable
            caption={role === ALL ? 'Tous les utilisateurs' : USER_ROLES[role].plural}
            columns={columns}
            data={rows}
            loading={loading}
            error={error?.message}
            onRetry={reload}
            getSearchText={searchText}
            searchPlaceholder="Nom, email, commerce, ville…"
            filters={[statusFilter]}
            rowActions={rowActions}
            getRowLabel={(user) => user.name}
            onRowClick={openDetails}
            initialSorting={[{ id: 'createdAt', desc: true }]}
            emptyState={{ icon: <Users />, title: 'Aucun compte', description: 'Les inscriptions apparaîtront ici.' }}
          />
        </TabsContent>
      </Tabs>

      <UserDetailsSheet
        user={details}
        actor={actor}
        open={Boolean(details)}
        onOpenChange={(open) => !open && closeDetails()}
        onAction={(action) => setPending({ user: details, action })}
      />
      <AccountStatusDialog
        pending={pending}
        onClose={() => setPending(null)}
        onDone={(action) => action === 'delete' && closeDetails()}
      />
    </div>
  );
}
