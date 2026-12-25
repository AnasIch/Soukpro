import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { NotFound } from 'components/layout/NotFound';
import { Reveal } from 'components/motion';
import { ProductGrid } from 'components/product/ProductGrid';
import { Rating } from 'components/product/Rating';
import { ContactSupplierButton } from 'components/messaging/ContactSupplierButton';
import { SupplierLogo } from 'components/supplier/SupplierLogo';
import { VerifiedBadge } from 'components/supplier/VerifiedBadge';
import { Breadcrumbs, Button, ArrowRightIcon, CalendarIcon, ClockIcon, MapPinIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { toSearchParams, EMPTY_FILTERS } from 'utils/catalogue';
import { cn } from 'utils/cn';
import { formatNumber } from 'utils/format';

export default function SupplierPage() {
  const { id } = useParams();
  const { getSupplierProducts, getSupplierWithCount } = useCatalogue();
  const supplier = getSupplierWithCount(id);
  const [category, setCategory] = useState('');
  const products = useMemo(() => (supplier ? getSupplierProducts(supplier.id) : []), [supplier, getSupplierProducts]);

  if (!supplier) {
    return (
      <NotFound
        title="Fournisseur introuvable"
        description="Ce fournisseur n'existe pas ou n'est plus actif sur SoukPro."
        action={
          <Button as={Link} to={ROUTES.suppliers}>
            Voir l'annuaire des fournisseurs
          </Button>
        }
      />
    );
  }

  const shown = category ? products.filter((product) => product.categoryName === category) : products;
  const catalogueUrl = `${ROUTES.catalogue}?${toSearchParams({ ...EMPTY_FILTERS, suppliers: [supplier.id] })}`;
  const facts = [
    { icon: MapPinIcon, label: 'Localisation', value: `${supplier.city}, ${supplier.region}` },
    { icon: CalendarIcon, label: 'En activité depuis', value: supplier.since },
    { icon: ClockIcon, label: 'Temps de réponse', value: supplier.responseTime },
  ];
  const tabClass = (active) =>
    cn(
      'focus-ring h-9 shrink-0 rounded-full border px-3.5 text-small transition-colors duration-fast',
      active ? 'border-primary bg-primary text-content-inverse' : 'border-line bg-surface-raised text-content-secondary hover:border-line-strong hover:text-content'
    );

  return (
    <>
      <title>{`${supplier.name} · Fournisseur SoukPro`}</title>
      <header className="border-b border-line bg-surface-raised">
        <div className="container-page py-6 lg:py-8">
          <Breadcrumbs items={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Fournisseurs', to: ROUTES.suppliers }, { label: supplier.name }]} />
          <Reveal className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <SupplierLogo supplier={supplier} size="xl" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-h1 text-content">{supplier.name}</h1>
                  <VerifiedBadge verified={supplier.verified} />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-content-secondary">
                  <Rating value={supplier.rating} count={supplier.reviewCount} className="text-small" />
                  <span>{supplier.categoryNames.join(' · ')}</span>
                </div>
                <p className="mt-3 max-w-2xl text-body text-content-secondary">{supplier.description}</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
              <ContactSupplierButton supplier={supplier} variant="primary" />
              <Button as={Link} to={catalogueUrl} variant="outline" rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
                Filtrer le catalogue sur ce fournisseur
              </Button>
            </div>
          </Reveal>
          <dl className="mt-8 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-content-muted" />
                <div>
                  <dt className="text-meta text-content-muted">{label}</dt>
                  <dd className="text-label text-content">{value}</dd>
                </div>
              </div>
            ))}
            <div className="flex items-start gap-3">
              <span className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-meta text-content-muted">Produits en catalogue</dt>
                <dd className="text-label tabular-nums text-content">{formatNumber(supplier.productCount)}</dd>
              </div>
            </div>
          </dl>
        </div>
      </header>

      <section aria-labelledby="supplier-products-title" className="container-page py-8 lg:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 id="supplier-products-title" className="text-h2 text-content">
            Produits du fournisseur
          </h2>
          {supplier.categoryNames.length > 1 && (
            <div role="group" aria-label="Filtrer par catégorie" className="-mx-gutter flex gap-2 overflow-x-auto px-gutter sm:mx-0 sm:px-0">
              <button type="button" aria-pressed={!category} onClick={() => setCategory('')} className={tabClass(!category)}>
                Tous ({products.length})
              </button>
              {supplier.categoryNames.map((name) => (
                <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={tabClass(category === name)}>
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
        <ProductGrid products={shown} animationKey={category} className="mt-6" />
      </section>
    </>
  );
}
