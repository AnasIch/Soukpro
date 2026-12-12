import { cn } from 'utils/cn';
import { LoadingSpinner } from './LoadingSpinner';

const variants = {
  primary: 'bg-primary text-content-inverse shadow-control hover:bg-primary-700 active:bg-primary-800',
  secondary: 'bg-primary-50 text-primary-700 hover:bg-primary-100 active:bg-primary-200',
  outline:
    'border border-line-strong bg-surface-raised text-content shadow-control hover:bg-surface-muted active:bg-line',
  ghost: 'text-content-secondary hover:bg-surface-muted hover:text-content active:bg-line',
  danger: 'bg-danger text-content-inverse shadow-control hover:bg-danger-700 active:bg-danger-700',
};

const sizes = {
  sm: 'h-9 gap-1.5 px-3 text-small', // dense desktop UI only (below 44px touch target)
  md: 'h-11 gap-2 px-4 text-label',
  lg: 'h-12 gap-2 px-6 text-body',
};

const iconOnlySizes = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-12 w-12' };

/**
 * Button with variants primary | secondary | outline | ghost | danger and
 * sizes sm | md | lg. Pass `iconOnly` with an `aria-label` for icon buttons.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  iconOnly = false,
  leftIcon,
  rightIcon,
  className,
  children,
  ref,
  ...props
}) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'focus-ring inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-control font-semibold',
        'transition-colors duration-fast ease-standard',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        iconOnly ? iconOnlySizes[size] : sizes[size],
        fullWidth && 'w-full',
        className
      )}
      {...props}
    >
      {loading ? <LoadingSpinner size="sm" label={null} /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
}
