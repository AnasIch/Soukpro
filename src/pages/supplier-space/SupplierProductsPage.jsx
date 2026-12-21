import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, ExternalLink, Eye, EyeOff, Package, PackagePlus, Pencil, Trash2 } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { ConfirmDialog } from 'components/admin/ConfirmDialog';
import { DataTable } from 'components/admin/DataTable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/shadcn/tabs';
import { STOCK, StockStatus } from 'components/product/StockStatus';
import { ProductFormDialog } from 'components/supplier-space/ProductFormDialog';
import { Button, StatusBadge } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { ROUTES } from 'data/navigation';
import { SUPPLIER_PRODUCT_LABELS } from 'data/productStatuses';
import { SUPPLIER_ROUTES } from 'data/supplierNavigation';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { getMyCompany } from 'services/supplierCompanyService';
import { deleteMyProduct, listCategoryOptions, listMyProducts } from 'services/supplierProductService';
import { formatNumber, formatPrice, formatPriceRounded } from 'utils/format';
import { unsplash } from 'utils/images';

const STATUS_PARAM = 'statut';
const DETAILS_PARAM = 'produit';
const NEW_PARAM = 'nouveau';
const ALL = 'tous';

const TABS = [
  { value: ALL, label: 'Tous' },
  { value: 'PUBLISHED', label: 'Publiés' },
  { value: 'PENDING', label: 'En attente' },
  { value: 'REJECTED', label: 'Refusés' },
];

const columns = [
  {
    accessorKey: 'name',
    header: 'Produit',
    cell: ({ row }) => {
      const product = row.original;
      const image = unsplash(product.photo, { width: 48, height: 48 });
      return (
        <div className="flex min-w-[14rem] items-center gap-3">
          <img src={image.src} srcSet={image.srcSet} alt="" width="40" height="40" loading="lazy" decoding="async" className="h-10 w-10 shrink-0 rounded-inner bg-muted object-cover" />
          <div className="min-w-0">
            <p className="line-clamp-2 font-semibold text-content">{product.name}</p>
            <p className="truncate text-meta text-content-muted">{[product.brand, product.categoryName].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'price',
    header: 'Prix HT',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="whitespace-nowrap tabular-nums">
        {formatPrice(row.original.price)}
        <span className="block text-meta text-content-muted">
          par {row.original.unit}, min. {formatNumber(row.original.minQuantity)}
        </span>
      </span>
    ),
  },
  {
    accessorKey: 'stock',
    header: 'Stock',
    meta: { hideBelow: 'sm' },
    sortingFn: (a, b) => Object.keys(STOCK).indexOf(a.original.stock) - Object.keys(STOCK).indexOf(b.original.stock),
    cell: ({ row }) => <StockStatus stock={row.original.stock} />,
  },
  {
    accessorKey: 'revenue',
    header: 'Ventes livrées',
    meta: { align: 'end', hideBelow: 'lg' },
    cell: ({ row }) => (
      <span className="whitespace-nowrap tabular-nums">
        {formatPriceRounded(row.original.revenue)}
        <span className="block text-meta text-content-muted">
          {formatNumber(row.original.unitsSold)} {row.original.unitsSold > 1 ? 'unités' : 'unité'}
        </span>
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Statut',
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div className="flex min-w-[10rem] flex-col items-start gap-1">
          <StatusBadge kind="product" status={product.status} label={SUPPLIER_PRODUCT_LABELS[product.status]} />
          {product.visible ? (
            <span className="inline-flex items-center gap-1 text-meta text-success-700">
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Visible sur le site
            </span>
          ) : product.status === 'REJECTED' ? (
            <span className="line-clamp-2 text-meta text-danger-700">Motif : {product.rejectionReason}</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-meta text-content-muted">
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              Masqué
            </span>
          )}
        </div>
      );
    },
  },
];

const searchText = (product) => `${product.name} ${product.brand ?? ''} ${product.categoryName}`;

/** /espace-fournisseur/produits: the supplier's products; it proposes, edits and deletes them. */
export default function SupplierProductsPage() {
  const toast = useToast();
  const { data, loading, error, reload } = useServiceQuery(listMyProducts);
  const company = useServiceQuery(getMyCompany);
  const categories = useServiceQuery(listCategoryOptions);
  const [searchParams, setSearchParams] = useSearchParams();
  const [deleting, setDeleting] = useState(null);

  const canSell = company.data?.canSell ?? true;
  const tab = TABS.find((item) => item.value === searchParams.get(STATUS_PARAM)) ?? TABS[0];
  const rows = useMemo(() => (tab.value === ALL ? data : data?.filter((product) => product.status === tab.value)), [data, tab]);
  const counts = useMemo(
    () => Object.fromEntries(TABS.map((item) => [item.value, data?.filter((product) => item.value === ALL || product.status === item.value).length ?? 0])),
    [data]
  );

  const updateParams = (change) =>
    setSearchParams(
      (params) => {
        change(params);
        return params;
      },
      { replace: true }
    );
  const setTab = (value) => updateParams((params) => (value === ALL ? params.delete(STATUS_PARAM) : params.set(STATUS_PARAM, value)));
  const openForm = (id) =>
    updateParams((params) => {
      params.delete(NEW_PARAM);
      if (id) params.set(DETAILS_PARAM, id);
      else params.delete(DETAILS_PARAM);
    });

  const creating = searchParams.get(NEW_PARAM) === '1' && canSell;
  const editing = data?.find((product) => product.id === searchParams.get(DETAILS_PARAM)) ?? null;

  const confirmDelete = async () => {
    try {
      await deleteMyProduct(deleting.id);
      toast.success('Produit supprimé', { description: `${deleting.name} n’est plus sur SoukPro.` });
      openForm(null);
    } catch (deleteError) {
      toast.danger('Suppression impossible', { description: deleteError.message });
      throw deleteError;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <title>Mes produits · Espace fournisseur SoukPro</title>
      <Tabs value={tab.value} onValueChange={setTab} className="flex flex-col gap-6">
        <AdminPageHeader
          title="Mes produits"
          description="Votre offre sur SoukPro. Chaque nouveau produit est vérifié par SoukPro avant d’apparaître dans le catalogue."
          actions={
            canSell && (
              <Button leftIcon={<PackagePlus className="h-4 w-4" />} onClick={() => updateParams((params) => params.set(NEW_PARAM, '1'))}>
                Ajouter un produit
              </Button>
            )
          }
        >
          {!canSell && (
            <p role="note" className="flex items-start gap-2 rounded-control bg-accent-50 px-4 py-3 text-small text-accent-900">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Vous pourrez proposer vos produits dès que SoukPro aura validé votre compte.{' '}
                <Link to={SUPPLIER_ROUTES.company} className="focus-ring rounded-inner font-semibold underline">
                  Compléter ma fiche entreprise
                </Link>
              </span>
            </p>
          )}
          <TabsList aria-label="Filtrer par statut" className="self-start">
            {TABS.map((item) => (
              <TabsTrigger key={item.value} value={item.value} disabled={loading}>
                {item.label}
                {!loading && (
                  <span
                    className={
                      item.value === 'REJECTED' && counts.REJECTED > 0
                        ? 'rounded-full bg-danger-100 px-1.5 text-meta font-semibold tabular-nums text-danger-700'
                        : 'rounded-full bg-surface-muted px-1.5 text-meta tabular-nums text-content-secondary'
                    }
                  >
                    {formatNumber(counts[item.value])}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </AdminPageHeader>

        <TabsContent value={tab.value} className="mt-0">
          <DataTable
            key={tab.value}
            caption={tab.value === ALL ? 'Mes produits' : `Mes produits : ${tab.label.toLowerCase()}`}
            columns={columns}
            data={rows}
            loading={loading}
            error={error?.message}
            onRetry={reload}
            getSearchText={searchText}
            searchPlaceholder="Nom, marque, catégorie…"
            rowActions={(product) => [
              { label: 'Modifier', icon: Pencil, onSelect: () => openForm(product.id) },
              product.visible && { label: 'Voir sur le site', icon: ExternalLink, onSelect: () => window.open(ROUTES.product(product.id), '_blank', 'noopener') },
              { label: 'Supprimer', icon: Trash2, variant: 'destructive', separatorBefore: true, onSelect: () => setDeleting(product) },
            ]}
            getRowLabel={(product) => product.name}
            onRowClick={(product) => openForm(product.id)}
            initialSorting={[{ id: 'status', desc: false }]}
            emptyState={{
              icon: <Package />,
              title: tab.value === ALL ? 'Aucun produit pour le moment' : 'Aucun produit dans cet onglet',
              description: canSell ? 'Ajoutez votre premier produit : SoukPro le vérifie puis le publie dans le catalogue.' : undefined,
            }}
          />
        </TabsContent>
      </Tabs>

      <ProductFormDialog
        open={creating || Boolean(editing)}
        onOpenChange={(open) => !open && openForm(null)}
        product={editing}
        categories={categories.data ?? []}
        onDelete={setDeleting}
      />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={deleting ? `Supprimer « ${deleting.name} » ?` : ''}
        description="Il disparaît aussitôt du site. Les commandes déjà passées le gardent, avec le prix du jour. Cette action est irréversible."
        confirmLabel="Supprimer"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
