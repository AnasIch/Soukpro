import { cn } from 'utils/cn';
import { LoadingSpinner } from './LoadingSpinner';

// `sheen`: a diagonal highlight sweeps across on hover (styles/motion.css).
const variants = {
  primary: 'sheen bg-primary text-content-inverse shadow-control hover:bg-primary-700 active:bg-primary-800',
  // Amber accent: always navy text (white on #F2A33A fails contrast).
  accent: 'sheen bg-accent text-navy shadow-control hover:bg-accent-400 active:bg-accent-300',
  secondary: 'bg-primary-50 text-primary-700 hover:bg-primary-100 active:bg-primary-200',
  outline:
    'border border-line-strong bg-surface-raised text-content shadow-control hover:bg-surface-muted active:bg-line',
  ghost: 'text-content-secondary hover:bg-surface-muted hover:text-content active:bg-line',
  danger: 'bg-danger text-content-inverse shadow-control hover:bg-danger-700 active:bg-danger-700',
  // For dark or primary-colored backgrounds (CTA bands, navy areas).
  inverse: 'sheen bg-surface-raised text-primary-700 shadow-control hover:bg-primary-50 active:bg-primary-100',
  'inverse-outline': 'border border-content-inverse/40 text-content-inverse hover:bg-content-inverse/10 active:bg-content-inverse/20',
};

const sizes = {
  sm: 'h-9 gap-1.5 px-3 text-small', // dense desktop UI only (below 44px touch target)
  md: 'h-11 gap-2 px-4 text-label',
  lg: 'h-12 gap-2 px-6 text-body',
};

const iconOnlySizes = { sm: 'h-9 w-9', md: 'h-11 w-11', lg: 'h-12 w-12' };

/**
 * Button with variants primary | accent | secondary | outline | ghost | danger,
 * plus inverse | inverse-outline for dark backgrounds, and sizes sm | md | lg.
 * Primary, accent and inverse get a hover sheen; every variant presses in
 * slightly (no movement with reduced motion).
 * Pass `iconOnly` with an `aria-label` for icon buttons.
 * Render a link styled as a button with `as={Link} to="/…"` (or `as="a"`).
 */
export function Button({
  as: Tag = 'button',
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
  const isButton = Tag === 'button';
  return (
    <Tag
      ref={ref}
      type={isButton ? type : undefined}
      disabled={isButton ? disabled || loading : undefined}
      aria-disabled={!isButton && disabled ? true : undefined}
      aria-busy={loading || undefined}
      className={cn(
        'focus-ring inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-control font-semibold',
        'transition-[color,background-color,border-color,transform] duration-fast ease-standard',
        'active:scale-[0.98] motion-reduce:active:scale-100',
        'disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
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
    </Tag>
  );
}
