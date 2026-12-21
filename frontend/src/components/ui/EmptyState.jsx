import { cn } from 'utils/cn';
import { AlertTriangleIcon, InboxIcon } from './icons';

const tones = {
  neutral: 'bg-surface-muted text-content-secondary ring-line',
  primary: 'bg-primary-50 text-primary-700 ring-primary-100',
  danger: 'bg-danger-50 text-danger-700 ring-danger-100',
};

/**
 * Shown when a list has no results, or (tone="danger") when it failed to
 * load: icon in a tinted ring, title, help text, action (e.g. "Réessayer").
 * `size`: md (in a card or table) | lg (whole page).
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  tone = 'neutral',
  size = 'md',
  titleAs: Title = 'h3',
  className,
}) {
  const fallbackIcon = tone === 'danger' ? <AlertTriangleIcon /> : <InboxIcon />;
  return (
    <div
      role={tone === 'danger' ? 'alert' : undefined}
      className={cn('flex flex-col items-center text-center', size === 'lg' ? 'px-6 py-16' : 'px-6 py-12', className)}
    >
      <div
        className={cn(
          'mb-5 flex items-center justify-center rounded-full ring-8',
          size === 'lg' ? 'h-20 w-20 [&>svg]:h-9 [&>svg]:w-9' : 'h-16 w-16 [&>svg]:h-7 [&>svg]:w-7',
          tones[tone]
        )}
        aria-hidden="true"
      >
        {icon ?? fallbackIcon}
      </div>
      <Title className={cn('font-semibold text-content', size === 'lg' ? 'text-h2' : 'text-h3')}>{title}</Title>
      {description && <p className="mt-2 max-w-md text-body text-content-secondary">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
