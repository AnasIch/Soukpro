import { cn } from 'utils/cn';
import { InboxIcon } from './icons';

/** Shown when a list or search has no results: icon, title, help text, action. */
export function EmptyState({
  icon = <InboxIcon className="h-6 w-6" />,
  title,
  description,
  action,
  titleAs: Title = 'h3',
  className,
}) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-12 text-center', className)}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-content-muted">
        {icon}
      </div>
      <Title className="text-h3 text-content">{title}</Title>
      {description && <p className="mt-2 max-w-sm text-small text-content-secondary">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
