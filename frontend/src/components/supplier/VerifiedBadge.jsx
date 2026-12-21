import { Badge, BadgeCheckIcon, ClockIcon } from 'components/ui';

/** "Vérifié" or "Vérification en cours" badge for a supplier. */
export function VerifiedBadge({ verified, className }) {
  return verified ? (
    <Badge variant="primary" className={className}>
      <BadgeCheckIcon className="h-4 w-4" />
      Vérifié
    </Badge>
  ) : (
    <Badge variant="neutral" className={className}>
      <ClockIcon className="h-4 w-4" />
      En cours de vérification
    </Badge>
  );
}
