import { Link, useLocation } from 'react-router-dom';
import { Hammer } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { Button, Card, EmptyState } from 'components/ui';
import { ADMIN_ROUTES, findAdminPage } from 'data/adminNavigation';

/** Admin pages not built yet (Phase 4, one page at a time). */
export default function AdminComingSoonPage() {
  const { pathname } = useLocation();
  const page = findAdminPage(pathname);
  const title = page?.label ?? 'Page introuvable';
  return (
    <div className="flex flex-col gap-6">
      <title>{`${title} · Administration SoukPro`}</title>
      <AdminPageHeader title={title} />
      <Card>
        <EmptyState
          icon={<Hammer />}
          title={page ? 'Cette page arrive bientôt' : 'Cette page n’existe pas'}
          description={page ? 'Elle est en cours de construction.' : `Aucune page d’administration ne correspond à « ${pathname} ».`}
          action={
            <Button as={Link} to={ADMIN_ROUTES.dashboard} variant="outline">
              Retour au tableau de bord
            </Button>
          }
        />
      </Card>
    </div>
  );
}
