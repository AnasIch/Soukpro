import { CatalogueView } from 'components/catalogue/CatalogueView';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';

export default function CataloguePage() {
  const { catalogueProducts } = useCatalogue();
  return (
    <>
      <title>Catalogue de gros · SoukPro</title>
      <CatalogueView
        products={catalogueProducts}
        breadcrumbs={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Catalogue' }]}
        title="Catalogue"
        description="Toutes les offres de gros des fournisseurs SoukPro, prix hors taxes par unité de vente."
      />
    </>
  );
}
