import { cn } from 'utils/cn';

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-card',
  lg: 'p-6 md:p-8',
};

/**
 * Surface container with the standard border, radius and shadow.
 * `interactive` adds the hover lift; use it when the whole card is a link
 * or button (`as="a"`, `as="button"`).
 */
export function Card({
  as: Tag = 'div',
  interactive = false,
  padding = 'md',
  className,
  children,
  ...props
}) {
  return (
    <Tag
      className={cn(
        'block rounded-card border border-line bg-surface-raised text-start shadow-card',
        interactive &&
          'focus-ring cursor-pointer transition-[box-shadow,transform,border-color] duration-base ease-standard ' +
            'hover:-translate-y-0.5 hover:border-line-strong hover:shadow-card-hover motion-reduce:hover:translate-y-0',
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
        <Title className="text-h3 text-content">{title}</Title>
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
