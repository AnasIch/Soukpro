import { Link, useLocation } from 'react-router-dom';
import { NotFound } from 'components/layout/NotFound';
import { Button } from 'components/ui';
import { ROUTES } from 'data/navigation';

/** An unknown address of the public site. */
export default function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <NotFound
      title="Page introuvable"
      description={`Aucune page ne correspond à « ${pathname} ». Elle a peut-être été déplacée.`}
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <Button as={Link} to={ROUTES.home}>
            Retour à l’accueil
          </Button>
          <Button as={Link} to={ROUTES.catalogue} variant="outline">
            Voir le catalogue
          </Button>
        </div>
      }
    />
  );
}
