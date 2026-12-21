import { Link } from 'react-router-dom';
import { Building2, Check, Clock, Package } from 'lucide-react';
import { Button, Card } from 'components/ui';
import { SUPPLIER_ROUTES } from 'data/supplierNavigation';
import { cn } from 'lib/utils';
import { formatDate } from 'utils/format';

/**
 * Supplier space of a supplier not approved yet: where the request stands
 * and what to do meanwhile (complete the company page). `company`: from
 * getMyCompany().
 */
export function PendingApprovalPanel({ company }) {
  const steps = [
    { label: 'Demande envoyée', detail: `Le ${formatDate(company.createdAt)}`, state: 'done', icon: Check },
    { label: 'Vérification par SoukPro', detail: 'Nous examinons les informations de votre entreprise.', state: 'current', icon: Clock },
    { label: 'Mise en vente de vos produits', detail: 'Vous pourrez proposer vos produits dès la validation.', state: 'next', icon: Package },
  ];

  return (
    <Card as="section" aria-labelledby="pending-approval-title" padding="lg" className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent-100 text-accent-800" aria-hidden="true">
          <Clock className="h-6 w-6" />
        </span>
        <div className="max-w-2xl">
          <h2 id="pending-approval-title" className="text-h2 text-content">
            Votre demande est en cours d’examen
          </h2>
          <p className="mt-1.5 text-body text-content-secondary">
            L’équipe SoukPro vérifie le compte de {company.name}. Vous recevrez une notification dès sa décision. En attendant,
            complétez la présentation de votre entreprise : c’est la première chose que verront les commerçants.
          </p>
        </div>
      </div>

      <ol className="grid gap-3 md:grid-cols-3" aria-label="Étapes de l’inscription">
        {steps.map(({ label, detail, state, icon: Icon }) => (
          <li
            key={label}
            className={cn(
              'flex gap-3 rounded-control border p-4',
              state === 'current' ? 'border-accent-300 bg-accent-50' : 'border-line bg-surface'
            )}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                state === 'done' && 'bg-success-100 text-success-700',
                state === 'current' && 'bg-accent-200 text-accent-900',
                state === 'next' && 'bg-surface-muted text-content-muted'
              )}
              aria-hidden="true"
            >
              <Icon className="h-4 w-4" />
            </span>
            <span className="min-w-0">
              <span className="block text-small font-semibold text-content">
                {label}
                {state === 'done' && <span className="sr-only"> (terminé)</span>}
                {state === 'current' && <span className="sr-only"> (en cours)</span>}
              </span>
              <span className="mt-0.5 block text-meta text-content-secondary">{detail}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-2">
        <Button as={Link} to={SUPPLIER_ROUTES.company} leftIcon={<Building2 className="h-4 w-4" />}>
          Compléter ma fiche entreprise
        </Button>
        <Button as={Link} to={SUPPLIER_ROUTES.settings} variant="outline">
          Paramètres du compte
        </Button>
      </div>
    </Card>
  );
}
