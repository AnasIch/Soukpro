import { CatalogueView } from 'components/catalogue/CatalogueView';
import { ROUTES } from 'data/navigation';
import { catalogueProducts } from 'data/selectors';

export default function CataloguePage() {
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
