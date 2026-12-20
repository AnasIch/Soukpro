import { cn } from 'utils/cn';

const variants = {
  neutral: 'bg-surface-muted text-content-secondary ring-line',
  primary: 'bg-primary-50 text-primary-700 ring-primary-200',
  accent: 'bg-accent-50 text-accent-700 ring-accent-200',
  success: 'bg-success-50 text-success-700 ring-success-200',
  warning: 'bg-warning-50 text-warning-700 ring-warning-200',
  danger: 'bg-danger-50 text-danger-700 ring-danger-200',
  info: 'bg-info-50 text-info-700 ring-info-200',
};

const dots = {
  neutral: 'bg-content-muted',
  primary: 'bg-primary',
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
};

const sizes = {
  sm: 'gap-1 px-2 py-0.5 text-meta [&>svg]:h-3.5 [&>svg]:w-3.5',
  md: 'gap-1.5 px-2.5 py-1 text-label [&>svg]:h-4 [&>svg]:w-4',
};

/**
 * Small label. Variants: neutral, primary, accent, success, warning, danger,
 * info. `size`: sm (dense tables, cards) | md. `dot` adds a colored dot;
 * an icon can be passed as the first child.
 */
export function Badge({ variant = 'neutral', size = 'sm', dot = false, className, children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full font-medium ring-1 ring-inset',
        sizes[size],
        variants[variant],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dots[variant])} aria-hidden="true" />}
      {children}
    </span>
  );
}
