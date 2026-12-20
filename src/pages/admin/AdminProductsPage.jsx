import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BadgeCheck, CircleX, ExternalLink, Eye, EyeOff, Package, Trash2 } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { DataTable } from 'components/admin/DataTable';
import { ConfirmDialog } from 'components/admin/ConfirmDialog';
import { ProductDecisionDialog } from 'components/admin/ProductDecisionDialog';
import { ProductDetailsSheet } from 'components/admin/ProductDetailsSheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'components/shadcn/tabs';
import { STOCK, StockStatus } from 'components/product/StockStatus';
import { Button, StatusBadge } from 'components/ui';
import { PRODUCT_STATUSES, PRODUCT_STATUS_ORDER } from 'data/productStatuses';
import { ROUTES } from 'data/navigation';
import { useToast } from 'context/ToastContext';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { deleteProduct, listProducts } from 'services/productService';
import { formatNumber, formatPrice } from 'utils/format';
import { unsplash } from 'utils/images';

const DETAILS_PARAM = 'produit';
const STATUS_PARAM = 'statut';
const ALL = 'tous';
const TAB_LABELS = { PENDING: 'À valider', PUBLISHED: 'Publiés', REJECTED: 'Refusés' };
// Address parameter → table column, so links can open a filtered list
// (?fournisseur=<id> from the supplier panel, ?categorie=<id>).
const URL_FILTERS = { fournisseur: 'supplierId', categorie: 'category', visibilite: 'visibility' };

const byFrench = (key) => (a, b) => a.original[key].localeCompare(b.original[key], 'fr');

const baseColumns = [
  {
    accessorKey: 'name',
    header: 'Produit',
    cell: ({ row }) => {
      const image = unsplash(row.original.photo, { width: 48, height: 48 });
      return (
        <div className="flex min-w-[14rem] items-center gap-3">
          <img
            src={image.src}
            srcSet={image.srcSet}
            alt=""
            width="40"
            height="40"
            loading="lazy"
            decoding="async"
            className="h-10 w-10 shrink-0 rounded-inner bg-muted object-cover"
          />
          <div className="min-w-0">
            <p className="line-clamp-2 font-semibold text-content">{row.original.name}</p>
            <p className="truncate text-meta text-content-muted">{row.original.brand}</p>
          </div>
        </div>
      );
    },
  },
  {
    id: 'supplierId',
    accessorFn: (product) => product.supplier.id,
    header: 'Fournisseur',
    sortingFn: (a, b) => a.original.supplier.name.localeCompare(b.original.supplier.name, 'fr'),
    meta: { hideBelow: 'md' },
    cell: ({ row }) => row.original.supplier.name,
  },
  {
    id: 'category',
    accessorKey: 'category',
    header: 'Catégorie',
    sortingFn: byFrench('categoryName'),
    meta: { hideBelow: 'lg' },
    cell: ({ row }) => row.original.categoryName,
  },
  {
    accessorKey: 'priceMin',
    header: 'Prix',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="whitespace-nowrap tabular-nums">
        {formatPrice(row.original.priceMin)} – {formatPrice(row.original.priceMax)}
        <span className="block text-meta text-content-muted">par {row.original.unit}</span>
      </span>
    ),
  },
  { accessorKey: 'stock', header: 'Stock', meta: { hideBelow: 'sm' }, cell: ({ row }) => <StockStatus stock={row.original.stock} /> },
  {
    accessorKey: 'orderCount',
    header: 'Commandes',
    meta: { align: 'end', hideBelow: 'lg' },
    cell: ({ row }) => formatNumber(row.original.orderCount),
  },
  { accessorKey: 'status', header: 'Validation', cell: ({ row }) => <StatusBadge kind="product" status={row.original.status} /> },
  {
    id: 'visibility',
    accessorFn: (product) => (product.visible ? 'visible' : 'hidden'),
    header: 'Catalogue',
    cell: ({ row }) =>
      row.original.visible ? (
        <span className="inline-flex items-center gap-1.5 text-small text-success-700">
          <Eye className="h-4 w-4" aria-hidden="true" />
          Visible
        </span>
      ) : (
        <span className="inline-flex items-start gap-1.5 text-small text-content-secondary">
          <EyeOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Masqué
            <span className="block text-meta text-content-muted">{row.original.hiddenReason}</span>
          </span>
        </span>
      ),
  },
];

/** Visible buttons on each row: Publier / Refuser while pending, Supprimer always. */
const actionsColumn = (onDecide, onDelete) => ({
  id: 'decision',
  header: 'Actions',
  enableSorting: false,
  cell: ({ row }) => (
    // The buttons must not open the row's details.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div className="flex flex-wrap items-center gap-2" onClick={(event) => event.stopPropagation()}>
      {row.original.status === 'PENDING' && (
        <>
          <Button
            size="sm"
            leftIcon={<BadgeCheck className="h-4 w-4" />}
            aria-label={`Publier ${row.original.name}`}
            onClick={() => onDecide(row.original, 'approve')}
          >
            Publier
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<CircleX className="h-4 w-4" />}
            aria-label={`Refuser ${row.original.name}`}
            onClick={() => onDecide(row.original, 'reject')}
          >
            Refuser
          </Button>
        </>
      )}
      <Button
        size="sm"
        variant="ghost"
        iconOnly
        aria-label={`Supprimer ${row.original.name}`}
        title="Supprimer"
        className="!text-danger-700 hover:!bg-danger-50"
        onClick={() => onDelete(row.original)}
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  ),
});

const uniqueOptions = (items, getValue, getLabel) =>
  [...new Map(items.map((item) => [getValue(item), getLabel(item)])).entries()]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'fr'));

const searchText = (product) => `${product.name} ${product.brand} ${product.supplier.name} ${product.categoryName}`;

/** /admin/produits: every supplier's products; new ones are published or refused (with a reason) by the admin. */
export default function AdminProductsPage() {
  const { data, loading, error, reload } = useServiceQuery(listProducts);
  const [searchParams, setSearchParams] = useSearchParams();
  const [decision, setDecision] = useState(null); // { product, action }
  const [toDelete, setToDelete] = useState(null);
  const toast = useToast();

  const statusParam = searchParams.get(STATUS_PARAM);
  const status = PRODUCT_STATUSES[statusParam] ? statusParam : ALL;
  const counts = useMemo(() => {
    const result = { [ALL]: data?.length ?? 0 };
    PRODUCT_STATUS_ORDER.forEach((key) => {
      result[key] = data?.filter((product) => product.status === key).length ?? 0;
    });
    return result;
  }, [data]);
  const rows = useMemo(() => {
    if (status === ALL) return data;
    const filtered = data?.filter((product) => product.status === status);
    // Submissions are reviewed first come, first served.
    return status === 'PENDING' ? filtered?.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt)) : filtered;
  }, [data, status]);
  const setStatus = (value) =>
    setSearchParams(
      (params) => {
        if (value === ALL) params.delete(STATUS_PARAM);
        else params.set(STATUS_PARAM, value);
        return params;
      },
      { replace: true },
    );

  const columns = useMemo(
    () => [...baseColumns, actionsColumn((product, action) => setDecision({ product, action }), setToDelete)],
    []
  );

  const filters = useMemo(() => {
    const products = data ?? [];
    return [
      {
        columnId: 'category',
        label: 'Catégorie',
        options: uniqueOptions(
          products,
          (p) => p.category,
          (p) => p.categoryName,
        ),
      },
      {
        columnId: 'supplierId',
        label: 'Fournisseur',
        options: uniqueOptions(
          products,
          (p) => p.supplier.id,
          (p) => p.supplier.name,
        ),
      },
      {
        columnId: 'visibility',
        label: 'Catalogue',
        options: [
          { value: 'visible', label: 'Visibles' },
          { value: 'hidden', label: 'Masqués' },
        ],
      },
      { columnId: 'stock', label: 'Stock', options: Object.entries(STOCK).map(([value, { label }]) => ({ value, label })) },
    ];
  }, [data]);

  const initialFilters = Object.entries(URL_FILTERS)
    .filter(([param]) => searchParams.get(param))
    .map(([param, id]) => ({ id, value: searchParams.get(param) }));
  const filtersKey = initialFilters.map((filter) => `${filter.id}=${filter.value}`).join('&');

  const hiddenCount = data?.filter((product) => !product.visible).length ?? 0;
  const details = data?.find((product) => product.id === searchParams.get(DETAILS_PARAM)) ?? null;
  const setDetails = (id) =>
    setSearchParams(
      (params) => {
        if (id) params.set(DETAILS_PARAM, id);
        else params.delete(DETAILS_PARAM);
        return params;
      },
      { replace: true },
    );

  const confirmDelete = async () => {
    try {
      await deleteProduct(toDelete.id);
      toast.success('Produit supprimé', { description: toDelete.name });
      if (searchParams.get(DETAILS_PARAM) === toDelete.id) setDetails(null);
    } catch (error) {
      toast.danger('Suppression impossible', { description: error.message });
      throw error;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <title>Produits · Administration SoukPro</title>
      <Tabs value={status} onValueChange={setStatus} className="flex flex-col gap-6">
        <AdminPageHeader
          title="Produits"
          description={
            data
              ? `${formatNumber(data.length)} produits proposés par les fournisseurs, dont ${formatNumber(hiddenCount)} masqués du catalogue. Un nouveau produit n’apparaît sur le site qu’après votre validation.`
              : 'Les produits proposés par les fournisseurs. Un nouveau produit n’apparaît sur le site qu’après votre validation.'
          }
        >
          <TabsList aria-label="Filtrer par validation" className="self-start">
            {[...PRODUCT_STATUS_ORDER.map((key) => ({ value: key, label: TAB_LABELS[key] })), { value: ALL, label: 'Tous' }].map((tab) => (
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
          <DataTable
            key={`${status}|${filtersKey}`}
            caption={status === ALL ? 'Produits' : `Produits : ${TAB_LABELS[status].toLowerCase()}`}
            columns={columns}
            data={rows}
            loading={loading}
            error={error?.message}
            onRetry={reload}
            getSearchText={searchText}
            searchPlaceholder="Produit, marque, fournisseur…"
            filters={filters}
            initialFilters={initialFilters}
            rowActions={(product) => [
              { label: 'Voir la fiche', icon: Eye, onSelect: () => setDetails(product.id) },
              product.status === 'PENDING' && {
                label: 'Publier',
                icon: BadgeCheck,
                separatorBefore: true,
                onSelect: () => setDecision({ product, action: 'approve' }),
              },
              product.status === 'PENDING' && {
                label: 'Refuser',
                icon: CircleX,
                variant: 'destructive',
                onSelect: () => setDecision({ product, action: 'reject' }),
              },
              product.visible && {
                label: 'Voir sur le site',
                icon: ExternalLink,
                onSelect: () => window.open(ROUTES.product(product.id), '_blank', 'noopener'),
              },
            ]}
            getRowLabel={(product) => product.name}
            onRowClick={(product) => setDetails(product.id)}
            initialSorting={status === 'PENDING' ? [] : [{ id: 'name', desc: false }]}
            emptyState={{
              icon: <Package />,
              title: status === 'PENDING' ? 'Aucun produit à valider' : 'Aucun produit',
              description:
                status === 'PENDING'
                  ? 'Les nouveaux produits des fournisseurs apparaîtront ici.'
                  : 'Les produits apparaîtront quand les fournisseurs les proposeront.',
            }}
          />
        </TabsContent>
      </Tabs>

      <ProductDetailsSheet
        product={details}
        open={Boolean(details)}
        onOpenChange={(open) => !open && setDetails(null)}
        onAction={(action) => (action === 'delete' ? setToDelete(details) : setDecision({ product: details, action }))}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && setToDelete(null)}
        title={toDelete ? `Supprimer « ${toDelete.name} » ?` : ''}
        description="Le produit disparaîtra du site et de l’administration, et le fournisseur sera prévenu. Les commandes passées gardent leurs lignes. Cette action est irréversible."
        confirmLabel="Supprimer le produit"
        onConfirm={confirmDelete}
      />
      <ProductDecisionDialog decision={decision} onClose={() => setDecision(null)} />
    </div>
  );
}
