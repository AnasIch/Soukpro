import { Link, useLocation } from 'react-router-dom';
import { Hammer } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { Button, Card, EmptyState } from 'components/ui';

/** A page of a signed-in area not built yet, or an unknown address in it. `area`: see DashboardLayout. */
export default function AreaComingSoonPage({ area }) {
  const { pathname } = useLocation();
  const page = area.findPage(pathname);
  const title = page?.label ?? 'Page introuvable';
  return (
    <div className="flex flex-col gap-6">
      <title>{`${title} · ${area.label} · SoukPro`}</title>
      <AdminPageHeader title={title} />
      <Card>
        <EmptyState
          icon={<Hammer />}
          title={page ? 'Cette page arrive bientôt' : 'Cette page n’existe pas'}
          description={page ? 'Elle est en cours de construction.' : `Aucune page de cet espace ne correspond à « ${pathname} ».`}
          action={
            <Button as={Link} to={area.home} variant="outline">
              Retour au tableau de bord
            </Button>
          }
        />
      </Card>
    </div>
  );
}
