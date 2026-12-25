import { Link, useNavigate } from 'react-router-dom';
import { Reveal, SplitHeading, Stagger, StaggerItem } from 'components/motion';
import { StockStatus } from 'components/product/StockStatus';
import { Button, SearchBar, BadgeCheckIcon, CheckIcon, ShieldCheckIcon } from 'components/ui';
import { PHOTOS } from 'data/images';
import { heroHighlights, popularSearches } from 'data/landing';
import { useAuth } from 'context/AuthContext';
import { ROLE_AREAS } from 'data/dashboardNavigation';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { useParallax } from 'hooks/useParallax';
import { formatPrice, formatQuantity, getPriceTiers } from 'utils/format';
import { unsplash } from 'utils/images';
import { Eyebrow } from './SectionHeader';

const heroImage = unsplash(PHOTOS.warehouseAisle, { width: 640, height: 760, quality: 80 });
/** A real offer from the catalogue, shown over the photo: price tiers sell B2B better than slogans. */
function OfferCard() {
  const offer = useCatalogue().featuredProducts[0];
  if (!offer) return null;
  const thumb = unsplash(offer.photo, { width: 56, height: 56 });
  return (
    <Link
      to={ROUTES.product(offer.id)}
      className="focus-ring block w-72 rounded-card border border-line bg-surface-raised p-4 shadow-overlay transition-colors duration-fast hover:border-line-strong"
    >
      <div className="flex items-center justify-between">
        <span className="text-meta font-semibold uppercase tracking-eyebrow text-content-muted">Offre de gros</span>
        <StockStatus stock={offer.stock} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <img src={thumb.src} srcSet={thumb.srcSet} alt="" width="56" height="56" className="h-12 w-12 rounded-control object-cover" />
        <div className="min-w-0">
          <p className="truncate text-label text-content">{offer.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-meta text-content-secondary">
            {offer.supplier.name}
            <BadgeCheckIcon className="h-4 w-4 text-primary" />
          </p>
        </div>
      </div>
      <table className="mt-3 w-full text-small">
        <caption className="sr-only">Prix dégressifs</caption>
        <tbody className="divide-y divide-line border-t border-line">
          {getPriceTiers(offer).map((tier) => (
            <tr key={tier.from}>
              <th scope="row" className="py-1.5 text-start font-normal text-content-secondary">
                Dès {formatQuantity(offer, tier.from)}
              </th>
              <td className="py-1.5 text-end font-semibold tabular-nums text-content">{formatPrice(tier.price)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Link>
  );
}

/** Sign-up for visitors; for a signed-in user, the way to its space (and the catalogue for a merchant). */
function HeroActions() {
  const { user } = useAuth();
  const area = user && ROLE_AREAS[user.role];
  if (area) {
    return (
      <>
        {user.role === 'commercant' && (
          <Button as={Link} to={ROUTES.catalogue} size="lg">
            Parcourir le catalogue
          </Button>
        )}
        <Button as={Link} to={area.to} size="lg" variant={user.role === 'commercant' ? 'outline' : 'primary'}>
          {area.label}
        </Button>
      </>
    );
  }
  return (
    <>
      <Button as={Link} to={ROUTES.registerMerchant} size="lg">
        Créer un compte commerçant
      </Button>
      <Button as={Link} to={ROUTES.registerSupplier} size="lg" variant="outline">
        Devenir fournisseur
      </Button>
    </>
  );
}

export function HeroSection() {
  const navigate = useNavigate();
  // Subtle parallax on the photo while scrolling past the hero.
  const imageRef = useParallax({ speed: 0.08, max: 32, cssVar: true });

  return (
    <section aria-labelledby="hero-title" className="border-b border-line bg-surface-raised">
      <div className="container-page grid grid-cols-1 items-center gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16 lg:py-20">
        <Stagger>
          <StaggerItem>
            <Eyebrow className="flex items-center gap-2">
              <span className="h-px w-6 bg-primary" aria-hidden="true" />
              Marketplace B2B · Approvisionnement en gros
            </Eyebrow>
          </StaggerItem>
          <SplitHeading as="h1" base={120} id="hero-title" className="mt-5 max-w-2xl text-display text-content">
            Achetez en gros auprès des <span className="text-primary">meilleurs fournisseurs</span> du Maroc
          </SplitHeading>
          <StaggerItem as="p" className="mt-5 max-w-xl text-body-lg text-content-secondary">
            SoukPro connecte épiceries, supérettes et commerçants aux grossistes vérifiés. Comparez les prix,
            commandez en quelques clics et faites-vous livrer partout au Maroc.
          </StaggerItem>

          <StaggerItem className="mt-8 max-w-xl">
            <SearchBar
              onSearch={(query) => navigate(query ? ROUTES.search(query) : ROUTES.catalogue)}
              placeholder="Huile, thé, farine, produits d’entretien…"
            />
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 text-small">
              <span className="text-content-muted">Populaire :</span>
              {popularSearches.map((term) => (
                <Link
                  key={term}
                  to={ROUTES.search(term)}
                  className="focus-ring rounded-full border border-line px-3 py-1 text-content-secondary transition-colors duration-fast hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
                >
                  {term}
                </Link>
              ))}
            </div>
          </StaggerItem>

          <StaggerItem className="mt-8 flex flex-col gap-3 sm:flex-row">
            <HeroActions />
          </StaggerItem>

          <StaggerItem as="ul" className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            {heroHighlights.map((item) => (
              <li key={item} className="flex items-center gap-2 text-small text-content-secondary">
                <CheckIcon className="h-4 w-4 text-success" />
                {item}
              </li>
            ))}
          </StaggerItem>
        </Stagger>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <Reveal variant="image" base={150} className="overflow-hidden rounded-card bg-surface-muted">
            <img
              ref={imageRef}
              src={heroImage.src}
              srcSet={heroImage.srcSet}
              alt="Allée d'un entrepôt de distribution avec des rayonnages remplis de marchandises"
              width="640"
              height="760"
              fetchPriority="high"
              className="parallax-media aspect-[4/3] w-full object-cover lg:aspect-[6/7]"
            />
          </Reveal>

          <Reveal base={600} className="absolute -bottom-6 start-4 hidden sm:block lg:-start-10 lg:bottom-10">
            <OfferCard />
          </Reveal>
          <Reveal
           
            base={750}
            className="absolute end-4 top-4 flex items-center gap-2 rounded-full border border-line bg-surface-raised py-1.5 pe-4 ps-1.5 shadow-overlay"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 text-primary">
              <ShieldCheckIcon className="h-4 w-4" />
            </span>
            <span className="text-label text-content">1 200+ fournisseurs vérifiés</span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
