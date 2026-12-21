import { useState } from 'react';
import { ExternalLink, Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { CategoryFormDialog } from 'components/admin/CategoryFormDialog';
import { ConfirmDialog } from 'components/admin/ConfirmDialog';
import { DataTable } from 'components/admin/DataTable';
import { Button } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { CATEGORY_GROUP_OPTIONS, deleteCategory, listCategories } from 'services/categoryService';
import { formatDate, formatNumber } from 'utils/format';

const columns = [
  {
    accessorKey: 'name',
    header: 'Catégorie',
    cell: ({ row }) => (
      <div className="min-w-[10rem]">
        <p className="font-semibold text-content">{row.original.name}</p>
        <p className="text-meta text-content-muted">/categories/{row.original.slug}</p>
      </div>
    ),
  },
  { accessorKey: 'groupe', header: 'Famille', cell: ({ row }) => row.original.groupeLabel || '—' },
  {
    accessorKey: 'description',
    header: 'Description',
    enableSorting: false,
    meta: { hideBelow: 'lg', className: 'max-w-sm' },
    cell: ({ row }) => <p className="line-clamp-2 text-content-secondary">{row.original.description || '—'}</p>,
  },
  {
    accessorKey: 'productCount',
    header: 'Produits',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="tabular-nums" title="Visibles / total">
        {formatNumber(row.original.publicProductCount)} / {formatNumber(row.original.productCount)}
      </span>
    ),
  },
  {
    id: 'changedAt',
    accessorFn: (category) => category.updatedAt ?? category.createdAt,
    header: 'Modifiée le',
    meta: { hideBelow: 'md' },
    cell: ({ getValue }) => <time dateTime={getValue()}>{formatDate(getValue())}</time>,
  },
];

const familyFilter = { columnId: 'groupe', label: 'Famille', options: CATEGORY_GROUP_OPTIONS };

const searchText = (category) => `${category.name} ${category.groupeLabel} ${category.description ?? ''}`;

/** /admin/categories: create, rename, move to another family, delete when empty. */
export default function AdminCategoriesPage() {
  const toast = useToast();
  const { data, loading, error, reload } = useServiceQuery(listCategories);
  const [form, setForm] = useState({ open: false, category: null });
  const [toDelete, setToDelete] = useState(null);

  const openForm = (category = null) => setForm({ open: true, category });

  const confirmDelete = async () => {
    try {
      await deleteCategory(toDelete.id);
      toast.success('Catégorie supprimée', { description: toDelete.name });
    } catch (deleteError) {
      toast.danger('Suppression impossible', { description: deleteError.message });
      throw deleteError;
    }
  };

  const rowActions = (category) => [
    { label: 'Modifier', icon: Pencil, onSelect: () => openForm(category) },
    {
      label: 'Voir sur le site',
      icon: ExternalLink,
      onSelect: () => window.open(`/categories/${category.slug}`, '_blank', 'noopener'),
    },
    {
      label: category.productCount ? `Supprimer (${category.productCount} produits)` : 'Supprimer',
      icon: Trash2,
      variant: 'destructive',
      separatorBefore: true,
      disabled: category.productCount > 0,
      onSelect: () => setToDelete(category),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <title>Catégories · Administration SoukPro</title>
      <AdminPageHeader
        title="Catégories"
        description="Les rayons du catalogue, rangés par famille. Une catégorie qui contient des produits ne peut pas être supprimée."
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => openForm()}>
            Nouvelle catégorie
          </Button>
        }
      />

      <DataTable
        caption="Catégories"
        columns={columns}
        data={data}
        loading={loading}
        error={error?.message}
        onRetry={reload}
        getSearchText={searchText}
        searchPlaceholder="Nom, famille, description…"
        filters={[familyFilter]}
        rowActions={rowActions}
        getRowLabel={(category) => category.name}
        onRowClick={openForm}
        initialSorting={[{ id: 'name', desc: false }]}
        emptyState={{
          icon: <Tags />,
          title: 'Aucune catégorie',
          description: 'Créez la première catégorie pour ranger les produits.',
          action: (
            <Button variant="outline" onClick={() => openForm()}>
              Nouvelle catégorie
            </Button>
          ),
        }}
      />

      <CategoryFormDialog
        open={form.open}
        category={form.category}
        categories={data ?? []}
        onOpenChange={(open) => setForm((current) => ({ ...current, open }))}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={toDelete ? `Supprimer la catégorie « ${toDelete.name} » ?` : ''}
        description="Elle disparaîtra du site et de la liste. Cette action est irréversible."
        confirmLabel="Supprimer la catégorie"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
