import { CategoryCard, CategoryCardSkeleton } from 'components/category/CategoryCard';
import { FamilyHeader } from 'components/category/FamilyHeader';
import { FamilyNav, familySectionId } from 'components/category/FamilyNav';
import { PageHeader } from 'components/layout/PageHeader';
import { Reveal, Stagger, StaggerItem } from 'components/motion';
import { Button, EmptyState, Skeleton } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCategoryFamilies } from 'hooks/useCategoryFamilies';
import { useScrollSpy } from 'hooks/useScrollSpy';
import { formatNumber } from 'utils/format';

const GRID = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4';

function Totals({ families }) {
  const rayons = families.reduce((sum, family) => sum + family.categories.length, 0);
  const offers = families.reduce((sum, family) => sum + family.productCount, 0);
  const items = [
    [families.length, families.length > 1 ? 'familles' : 'famille'],
    [rayons, rayons > 1 ? 'rayons' : 'rayon'],
    [offers, offers > 1 ? 'offres' : 'offre'],
  ];
  return (
    <dl className="mt-6 flex flex-wrap gap-3">
      {items.map(([value, label]) => (
        <div key={label} className="flex items-baseline gap-1.5 rounded-full border border-line bg-surface px-4 py-1.5">
          <dt className="sr-only">{label}</dt>
          <dd className="text-label font-semibold tabular-nums text-content">{formatNumber(value)}</dd>
          <dd className="text-small text-content-secondary" aria-hidden="true">
            {label}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function LoadingFamilies() {
  return (
    <div aria-busy="true" className="space-y-14">
      <p className="sr-only" role="status">
        Chargement des catégories…
      </p>
      {[4, 2].map((count, i) => (
        <div key={i}>
          <div className="flex items-start gap-5" aria-hidden="true">
            <Skeleton className="h-14 w-14 shrink-0 rounded-card" />
            <div className="flex-1 space-y-3">
              <Skeleton variant="text" className="h-6 w-48" />
              <Skeleton variant="text" className="w-2/3 max-w-md" />
            </div>
          </div>
          <div className={`mt-6 ${GRID}`}>
            {Array.from({ length: count }, (_, j) => (
              <CategoryCardSkeleton key={j} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * All categories, grouped by family: a sticky row of family chips (the
 * family in view is highlighted), then one section per family with its
 * header and a grid of category cards. Families without categories are
 * not shown.
 */
export default function CategoriesPage() {
  const { status, families, retry } = useCategoryFamilies();
  const activeId = useScrollSpy(families.map(familySectionId));

  return (
    <>
      <title>Toutes les catégories · SoukPro</title>
      <PageHeader
        breadcrumbs={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Catégories' }]}
        title="Toutes les catégories"
        animatedTitle
        description="Tous les rayons de gros, regroupés par famille : de la mode aux fournitures professionnelles."
      >
        {status === 'success' && families.length > 0 && <Totals families={families} />}
      </PageHeader>

      {status === 'success' && families.length > 0 && <FamilyNav families={families} activeId={activeId} />}

      <div className="container-page py-10 lg:py-14">
        {status === 'loading' && <LoadingFamilies />}

        {status === 'error' && (
          <EmptyState
            tone="danger"
            size="lg"
            title="Impossible de charger les catégories"
            description="Vérifiez votre connexion puis réessayez."
            action={<Button onClick={retry}>Réessayer</Button>}
          />
        )}

        {status === 'success' && families.length === 0 && (
          <EmptyState size="lg" title="Aucune catégorie pour le moment" description="Les rayons apparaîtront ici dès qu'ils seront publiés." />
        )}

        {status === 'success' && families.length > 0 && (
          <div className="space-y-16 lg:space-y-20">
            {families.map((family) => {
              const id = familySectionId(family);
              return (
                <section key={family.id} id={id} aria-labelledby={`${id}-titre`} className="scroll-mt-36">
                  <Reveal>
                    <FamilyHeader family={family} id={`${id}-titre`} />
                  </Reveal>
                  <Stagger as="ul" className={`mt-6 ${GRID}`}>
                    {family.categories.map((category) => (
                      <StaggerItem as="li" key={category.slug}>
                        <CategoryCard category={category} />
                      </StaggerItem>
                    ))}
                  </Stagger>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
