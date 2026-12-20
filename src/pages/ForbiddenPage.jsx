import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Reveal } from 'components/motion';
import { Button, EmptyState } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { AUTH_ROUTES } from 'data/auth';

/** 403: signed in, but this area belongs to another role (e.g. /admin for a merchant). */
export default function ForbiddenPage() {
  const { user, logout } = useAuth();
  return (
    <div className="container-page flex min-h-[60vh] items-center justify-center py-section">
      <title>Accès refusé · SoukPro</title>
      <Reveal scale>
        <EmptyState
          size="lg"
          titleAs="h1"
          tone="danger"
          icon={<ShieldAlert />}
          title="Accès refusé"
          description={`Erreur 403 : cet espace est réservé aux administrateurs. ${
            user ? `Vous êtes connecté en tant que ${user.name}.` : ''
          }`}
          action={
            <>
              <Button as={Link} to="/">
                Retour à l'accueil
              </Button>
              <Button as={Link} to={AUTH_ROUTES.login} variant="outline" onClick={logout}>
                Changer de compte
              </Button>
            </>
          }
        />
      </Reveal>
    </div>
  );
}
