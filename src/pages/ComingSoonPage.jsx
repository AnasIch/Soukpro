import { Link, useLocation } from 'react-router-dom';
import { Reveal } from 'components/motion';
import { Button, EmptyState, ClockIcon } from 'components/ui';

/** Temporary destination for links to pages that are not built yet. */
export default function ComingSoonPage() {
  const { pathname } = useLocation();
  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-section">
      <title>Bientôt disponible · SoukPro</title>
      <Reveal preset="scaleIn">
        <EmptyState
          titleAs="h1"
          icon={<ClockIcon className="h-6 w-6" />}
          title="Cette page arrive bientôt"
          description={`La page « ${pathname} » est en cours de construction.`}
          action={
            <Button as={Link} to="/">
              Retour à l'accueil
            </Button>
          }
        />
      </Reveal>
    </div>
  );
}
