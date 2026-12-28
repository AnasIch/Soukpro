import { Link } from 'react-router-dom';
import { House, Laptop, Package, Shirt, ShoppingBag, Smartphone, SprayCan } from 'lucide-react';
import { Stagger, StaggerItem } from 'components/motion';
import { Button, ArrowRightIcon } from 'components/ui';
import { landingCategories } from 'data/landing';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { cn } from 'utils/cn';
import { SectionHeader } from './SectionHeader';

const ICONS = { shirt: Shirt, laptop: Laptop, phone: Smartphone, home: House, beauty: SprayCan, bag: ShoppingBag, supplies: Package };

/** One sector: a link when the catalogue has offers for it, otherwise "Bientôt". */
function SectorCard({ sector, category }) {
  const Icon = ICONS[sector.icon];
  return (
    <div
      className={cn(
        'relative flex h-full flex-col items-center gap-3 rounded-card border border-line bg-surface-raised px-3 py-5 text-center',
        category &&
          'hover-lift shadow-card focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-surface'
      )}
    >
      <Icon className={cn('h-8 w-8', category ? 'text-primary' : 'text-content-secondary')} strokeWidth={1.75} aria-hidden="true" />
      <h3 className="text-label text-content">
        {category ? (
          <Link to={ROUTES.category(category.slug)} className="outline-none after:absolute after:inset-0 after:rounded-card">
            {sector.name}
          </Link>
        ) : (
          sector.name
        )}
      </h3>
      {!category && <p className="mt-auto text-meta text-content-muted">Bientôt</p>}
    </div>
  );
}

/** The seven sectors of the marketplace; the full list lives on /categories. */
export function CategoriesSection() {
  const { getCategoryWithCount } = useCatalogue();
  const categoryOf = (sector) => {
    const category = getCategoryWithCount(sector.slug);
    return category?.productCount > 0 ? category : undefined;
  };
  return (
    <section id="categories" aria-labelledby="categories-title" className="scroll-mt-20 pt-section">
      <div className="container-page">
        <SectionHeader
          id="categories-title"
          title="Nos catégories"
          action={
            <Button as={Link} to={ROUTES.categories} variant="outline" rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
              Voir toutes les catégories
            </Button>
          }
        />
        <Stagger as="ul" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {landingCategories.map((sector) => (
            <StaggerItem as="li" key={sector.name}>
              <SectorCard sector={sector} category={categoryOf(sector)} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
