import { Link, useParams } from 'react-router-dom';
import { CatalogueView } from 'components/catalogue/CatalogueView';
import { NotFound } from 'components/layout/NotFound';
import { Button } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';

export default function CategoryPage() {
  const { slug } = useParams();
  const { catalogueProducts, getCategoryWithCount } = useCatalogue();
  const category = getCategoryWithCount(slug);

  if (!category) {
    return (
      <NotFound
        title="Catégorie introuvable"
        description="Cette catégorie n'existe pas ou a été renommée."
        action={
          <Button as={Link} to={ROUTES.categories}>
            Voir toutes les catégories
          </Button>
        }
      />
    );
  }

  return (
    <>
      <title>{`${category.name} en gros · SoukPro`}</title>
      <CatalogueView
        key={category.slug}
        products={catalogueProducts.filter((product) => product.category === category.slug)}
        hideCategories
        breadcrumbs={[
          { label: 'Accueil', to: ROUTES.home },
          { label: 'Catégories', to: ROUTES.categories },
          { label: category.name },
        ]}
        title={category.name}
        description={category.description}
        searchPlaceholder={`Rechercher dans ${category.name}…`}
      />
    </>
  );
}
