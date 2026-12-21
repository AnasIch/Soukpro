import { Link } from 'react-router-dom';
import { CategoryCard } from 'components/category/CategoryCard';
import { Stagger, StaggerItem } from 'components/motion';
import { Button, ArrowRightIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { SectionHeader } from './SectionHeader';

/** Preview of six popular categories; the full list lives on /categories. */
export function CategoriesSection() {
  const { popularCategories } = useCatalogue();
  return (
    <section id="categories" aria-labelledby="categories-title" className="scroll-mt-20 pb-section">
      <div className="container-page">
        <SectionHeader
          id="categories-title"
          eyebrow="Catégories populaires"
          title="Tout pour approvisionner votre commerce"
          description="Des produits alimentaires aux fournitures, trouvez vos références habituelles au prix de gros."
          action={
            <Button as={Link} to={ROUTES.categories} variant="outline" rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
              Voir toutes les catégories
            </Button>
          }
        />
        <Stagger as="ul" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {popularCategories.map((category) => (
            <StaggerItem as="li" key={category.slug}>
              <CategoryCard category={category} variant="compact" />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
