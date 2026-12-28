import { Link } from 'react-router-dom';
import { ChartNoAxesCombined } from 'lucide-react';
import { Reveal } from 'components/motion';
import { Button, ArrowRightIcon } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { ROUTES } from 'data/navigation';

/** The closing sign-up band, for visitors only. */
export function CtaSection() {
  const { user } = useAuth();
  if (user) return null;
  return (
    <section aria-labelledby="cta-title" className="pb-section">
      <div className="container-page">
        <Reveal
          className="grid gap-8 rounded-card bg-navy px-6 py-10 sm:px-10 lg:grid-cols-[auto_minmax(0,1.4fr)_auto] lg:items-center lg:gap-12 lg:px-14 lg:py-14"
        >
          <ChartNoAxesCombined className="h-14 w-14 text-primary-500" strokeWidth={1.75} aria-hidden="true" />
          <div>
            <h2 id="cta-title" className="text-h2 text-content-inverse">
              Rejoignez les professionnels de la marketplace
            </h2>
            <p className="mt-3 max-w-xl text-body text-navy-muted">
              Inscription gratuite, sans engagement. Commerçants : approvisionnez-vous au meilleur prix de gros.
              Fournisseurs : vendez à des milliers de commerces dans tout le Maroc.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Button
              as={Link}
              to={ROUTES.registerMerchant}
              size="lg"
              rightIcon={<ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />}
            >
              Créer un compte commerçant
            </Button>
            <Button as={Link} to={ROUTES.registerSupplier} variant="inverse-outline" size="lg">
              Devenir fournisseur
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
