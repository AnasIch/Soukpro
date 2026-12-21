import { cn } from 'utils/cn';
import { offersLabel, rayonsLabel, toneOf } from './categoryTones';

/**
 * Header of a category family section: tinted icon, name (h2 by default),
 * one-line description, number of rayons and offers.
 */
export function FamilyHeader({ family, id, as: Heading = 'h2', className }) {
  const Icon = family.icon;
  return (
    <div className={cn('flex items-start gap-4 sm:gap-5', className)}>
      <span
        className={cn('flex h-14 w-14 shrink-0 items-center justify-center rounded-card', toneOf(family.tone).tint)}
        aria-hidden="true"
      >
        {Icon && <Icon className="h-7 w-7" />}
      </span>
      <div className="min-w-0">
        <Heading id={id} className="text-h2 font-semibold text-content">
          {family.label}
        </Heading>
        <p className="mt-1 text-body text-content-secondary">{family.description}</p>
        <p className="mt-2 text-small text-content-muted">
          {rayonsLabel(family.categories.length)} · {offersLabel(family.productCount)}
        </p>
      </div>
    </div>
  );
}
