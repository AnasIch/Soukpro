import { Link } from 'react-router-dom';
import { ProductGrid } from 'components/product/ProductGrid';
import { Button, ArrowRightIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { SectionHeader } from './SectionHeader';

/** Eight featured offers; the full catalogue lives on /catalogue. */
export function FeaturedProductsSection() {
  const { featuredProducts } = useCatalogue();
  return (
    <section id="produits" aria-labelledby="products-title" className="scroll-mt-20 border-y border-line bg-surface-raised py-section">
      <div className="container-page">
        <SectionHeader
          id="products-title"
          eyebrow="Produits en vedette"
          title="Les meilleures offres de gros du moment"
          description="Prix hors taxes, par unité de vente, auprès de fournisseurs sélectionnés."
          action={
            <Button as={Link} to={ROUTES.catalogue} variant="outline" rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
              Voir tous les produits
            </Button>
          }
        />
        <ProductGrid products={featuredProducts.slice(0, 8)} className="mt-8" />
      </div>
    </section>
  );
}
