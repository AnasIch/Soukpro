import { Badge, BadgeCheckIcon, ClockIcon } from 'components/ui';

/** "Vérifié" or "Vérification en cours" badge for a supplier. */
export function VerifiedBadge({ verified, className }) {
  return verified ? (
    <Badge variant="primary" className={className}>
      <BadgeCheckIcon className="h-3.5 w-3.5" />
      Vérifié
    </Badge>
  ) : (
    <Badge variant="neutral" className={className}>
      <ClockIcon className="h-3.5 w-3.5" />
      En cours de vérification
    </Badge>
  );
}
