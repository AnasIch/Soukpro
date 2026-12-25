import { Link, useParams } from 'react-router-dom';
import { NotFound } from 'components/layout/NotFound';
import { Reveal } from 'components/motion';
import { ProductGrid } from 'components/product/ProductGrid';
import { ContactSupplierButton } from 'components/messaging/ContactSupplierButton';
import { PurchasePanel } from 'components/product/PurchasePanel';
import { Rating } from 'components/product/Rating';
import { SupplierLogo } from 'components/supplier/SupplierLogo';
import { VerifiedBadge } from 'components/supplier/VerifiedBadge';
import { Breadcrumbs, Button, ClockIcon, CreditCardIcon, MapPinIcon, ShieldCheckIcon, TruckIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { formatNumber, formatQuantity } from 'utils/format';
import { unsplash } from 'utils/images';

const guarantees = [
  { icon: TruckIcon, text: 'Livraison en 48 à 72 h dans les grandes villes' },
  { icon: CreditCardIcon, text: 'Paiement à la livraison ou par virement bancaire' },
  { icon: ShieldCheckIcon, text: 'Litige pris en charge par SoukPro sous 7 jours' },
];

export default function ProductPage() {
  const { id } = useParams();
  const { getCatalogueProduct, getRelatedProducts, getSupplierWithCount } = useCatalogue();
  const product = getCatalogueProduct(id);

  if (!product) {
    return (
      <NotFound
        title="Produit introuvable"
        description="Cette offre n'existe pas ou n'est plus disponible."
        action={
          <Button as={Link} to={ROUTES.catalogue}>
            Retour au catalogue
          </Button>
        }
      />
    );
  }

  const supplier = getSupplierWithCount(product.supplierId);
  const related = getRelatedProducts(product);
  const image = unsplash(product.photo, { width: 720, height: 720, quality: 80 });

  const specs = [
    ['Marque', product.brand],
    ['Catégorie', product.categoryName],
    ['Unité de vente', product.unit],
    ['Commande minimum', formatQuantity(product, product.minQuantity)],
    ['Expédié depuis', `${supplier.city}, ${supplier.region}`],
    ['Référence', product.id.toUpperCase()],
  ];

  return (
    <>
      <title>{`${product.name} · SoukPro`}</title>
      <div className="border-b border-line bg-surface-raised">
        <div className="container-page py-4">
          <Breadcrumbs
            items={[
              { label: 'Accueil', to: ROUTES.home },
              { label: 'Catalogue', to: ROUTES.catalogue },
              { label: product.categoryName, to: ROUTES.category(product.category) },
              { label: product.name },
            ]}
          />
        </div>
      </div>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:py-12">
        <Reveal variant="fade">
          <div className="overflow-hidden rounded-card border border-line bg-surface-muted lg:sticky lg:top-24">
            <img
              src={image.src}
              srcSet={image.srcSet}
              alt={product.alt}
              width="720"
              height="720"
              fetchPriority="high"
              className="aspect-square w-full object-cover"
            />
          </div>
        </Reveal>

        <Reveal base={100}>
          <Link
            to={ROUTES.category(product.category)}
            className="focus-ring rounded-sm text-meta font-semibold uppercase tracking-eyebrow text-primary-700 hover:text-primary-800"
          >
            {product.categoryName}
          </Link>
          <h1 className="mt-2 text-h1 text-content">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-small text-content-secondary">
            <Rating value={product.rating} count={product.reviewCount} className="text-small" />
            <span>{formatNumber(product.sales)} commandés ce mois-ci</span>
            <span>
              Marque <span className="font-medium text-content">{product.brand}</span>
            </span>
          </div>

          <div className="mt-6">
            <PurchasePanel product={product} />
          </div>

          <section aria-labelledby="supplier-title" className="mt-5 rounded-card border border-line bg-surface-raised p-5">
            <h2 id="supplier-title" className="sr-only">
              Fournisseur
            </h2>
            <div className="flex items-start gap-4">
              <SupplierLogo supplier={supplier} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link to={ROUTES.supplier(supplier.id)} className="focus-ring rounded-sm text-body font-semibold text-content hover:text-primary-700">
                    {supplier.name}
                  </Link>
                  <VerifiedBadge verified={supplier.verified} />
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-content-secondary">
                  <span className="flex items-center gap-1">
                    <MapPinIcon className="h-4 w-4 text-content-muted" />
                    {supplier.city}
                  </span>
                  <span className="flex items-center gap-1">
                    <ClockIcon className="h-4 w-4 text-content-muted" />
                    Répond en {supplier.responseTime}
                  </span>
                  <Rating value={supplier.rating} count={supplier.reviewCount} />
                </p>
              </div>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button as={Link} to={ROUTES.supplier(supplier.id)} variant="outline" fullWidth>
                Voir ses {formatNumber(supplier.productCount)} produits
              </Button>
              <ContactSupplierButton supplier={supplier} product={product} fullWidth />
            </div>
          </section>

          <ul className="mt-5 space-y-2.5">
            {guarantees.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-2.5 text-small text-content-secondary">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                {text}
              </li>
            ))}
          </ul>

          {product.description && (
            <section aria-labelledby="description-title" className="mt-8">
              <h2 id="description-title" className="text-h3 text-content">
                Description
              </h2>
              <p className="mt-3 whitespace-pre-line text-body text-content-secondary">{product.description}</p>
            </section>
          )}

          <section aria-labelledby="specs-title" className="mt-8">
            <h2 id="specs-title" className="text-h3 text-content">
              Caractéristiques
            </h2>
            <dl className="mt-3 divide-y divide-line border-y border-line">
              {specs.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[10rem_minmax(0,1fr)] gap-4 py-2.5 text-small">
                  <dt className="text-content-muted">{label}</dt>
                  <dd className="text-content">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Reveal>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-line bg-surface-raised py-section">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-title" className="text-h2 text-content">
                Produits similaires
              </h2>
              <Link to={ROUTES.category(product.category)} className="focus-ring rounded-sm text-label text-primary-700 hover:text-primary-800">
                Tout le rayon {product.categoryName}
              </Link>
            </div>
            <ProductGrid products={related} className="mt-6" animationKey={product.id} />
          </div>
        </section>
      )}
    </>
  );
}
