import { cn } from 'utils/cn';

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-card',
  lg: 'p-6 md:p-8',
};

const surfaces = {
  default: 'border border-line bg-surface-raised shadow-card',
  // Translucent surface-raised with blur (index.css `.glass`): over photos,
  // tinted sections and the warm page background.
  glass: 'glass',
  muted: 'border border-line bg-surface-muted',
  outline: 'border border-line bg-transparent',
};

/**
 * Surface container (12px radius). `variant`: default | glass | muted |
 * outline. `interactive` adds the hover lift (rises 6px, larger shadow
 * fades in); use it when the whole card is a link or button
 * (`as="a"`, `as={Link}`, `as="button"`).
 */
export function Card({
  as: Tag = 'div',
  variant = 'default',
  interactive = false,
  padding = 'md',
  className,
  children,
  ...props
}) {
  return (
    <Tag
      className={cn(
        'block rounded-card text-start',
        surfaces[variant],
        interactive && 'hover-lift focus-ring cursor-pointer',
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ title, description, action, titleAs: Title = 'h3', className }) {
  return (
    <div className={cn('flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        <Title className="text-h3 font-semibold text-content">{title}</Title>
        {description && <p className="mt-1 text-small text-content-secondary">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardFooter({ className, children }) {
  return (
    <div className={cn('mt-5 flex items-center justify-end gap-2 border-t border-line pt-4', className)}>
      {children}
    </div>
  );
}
