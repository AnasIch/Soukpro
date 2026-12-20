import { CategoryCard } from 'components/category/CategoryCard';
import { PageHeader } from 'components/layout/PageHeader';
import { Stagger, StaggerItem } from 'components/motion';
import { ROUTES } from 'data/navigation';
import { catalogueProducts, categoriesWithCounts } from 'data/selectors';
import { formatNumber } from 'utils/format';

export default function CategoriesPage() {
  return (
    <>
      <title>Toutes les catégories · SoukPro</title>
      <PageHeader
        breadcrumbs={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Catégories' }]}
        title="Toutes les catégories"
        description={`${categoriesWithCounts.length} rayons de gros et ${formatNumber(catalogueProducts.length)} offres, de l'épicerie aux fournitures.`}
      />
      <div className="container-page py-8 lg:py-10">
        <Stagger as="ul" step={0.05} trigger="mount" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
          {categoriesWithCounts.map((category) => (
            <StaggerItem as="li" key={category.slug} preset="fadeUpSmall">
              <CategoryCard category={category} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </>
  );
}
