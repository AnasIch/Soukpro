import { Link, useNavigate } from 'react-router-dom';
import { SplitHeading, Stagger, StaggerItem } from 'components/motion';
import { ArrowRightIcon, Button, CheckIcon, SearchBar } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { ROLE_AREAS } from 'data/dashboardNavigation';
import { PHOTOS } from 'data/images';
import { heroHighlights } from 'data/landing';
import { ROUTES } from 'data/navigation';
import { unsplash } from 'utils/images';

const heroImage = unsplash(PHOTOS.clothingRail, { width: 900, height: 760, quality: 80 });

/** Products and suppliers for visitors; for a signed-in user, the way to its space (and the catalogue for a merchant). */
function HeroActions() {
  const { user } = useAuth();
  const area = user && ROLE_AREAS[user.role];
  if (area) {
    return (
      <>
        {user.role === 'commercant' && (
          <Button as={Link} to={ROUTES.catalogue} size="lg" className="rounded-full">
            Parcourir le catalogue
          </Button>
        )}
        <Button as={Link} to={area.to} size="lg" className="rounded-full" variant={user.role === 'commercant' ? 'outline' : 'primary'}>
          {area.label}
        </Button>
      </>
    );
  }
  return (
    <>
      <Button as={Link} to={ROUTES.catalogue} size="lg" className="rounded-full" rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}>
        Explorer les produits
      </Button>
      <Button as={Link} to={ROUTES.suppliers} size="lg" variant="outline" className="rounded-full border-primary-600 text-primary-700 hover:bg-primary-50">
        Voir nos fournisseurs
      </Button>
    </>
  );
}

export function HeroSection() {
  const navigate = useNavigate();

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-line bg-gradient-to-r from-surface-raised via-primary-50 to-primary-100"
    >
      <div className="container-page py-12 md:py-16 lg:py-20">
        <Stagger className="lg:w-1/2 lg:pe-8">
          <SplitHeading as="h1" base={120} id="hero-title" className="max-w-2xl text-display text-content">
            Votre plateforme B2B <span className="text-primary">pour acheter en gros en toute</span>{' '}
            <span className="text-primary underline decoration-primary-400 decoration-4 underline-offset-8">confiance</span>
          </SplitHeading>
          <StaggerItem as="p" className="mt-6 max-w-xl text-body-lg text-content-secondary">
            Découvrez des fournisseurs fiables, faites vos achats en gros et développez votre activité facilement.
          </StaggerItem>

          <StaggerItem className="mt-8 flex flex-col gap-3 sm:flex-row">
            <HeroActions />
          </StaggerItem>

          <StaggerItem className="mt-8 max-w-xl">
            <SearchBar
              onSearch={(query) => navigate(query ? ROUTES.search(query) : ROUTES.catalogue)}
              placeholder="Rechercher un produit, une marque…"
            />
          </StaggerItem>

          <StaggerItem as="ul" className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {heroHighlights.map((item) => (
              <li key={item} className="flex items-center gap-2 text-small text-content-secondary">
                <CheckIcon className="h-4 w-4 text-success" />
                {item}
              </li>
            ))}
          </StaggerItem>
        </Stagger>
      </div>

      {/* Photo: a plain band on small screens; from lg, an arc edged in orange. */}
      <div className="relative h-64 sm:h-80 lg:absolute lg:inset-y-0 lg:end-0 lg:h-auto lg:w-[46%] rtl:lg:-scale-x-100">
        <div className="absolute inset-0 hidden bg-primary-500 lg:block lg:[clip-path:ellipse(100%_105%_at_100%_40%)]" aria-hidden="true" />
        <img
          src={heroImage.src}
          srcSet={heroImage.srcSet}
          alt="Vêtements aux tons beiges et bruns suspendus à un portant"
          width="900"
          height="760"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover lg:[clip-path:ellipse(95%_102%_at_100%_40%)]"
        />
      </div>
    </section>
  );
}
