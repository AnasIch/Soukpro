import { cn } from 'utils/cn';

const styles = {
  primary: 'bg-primary-50 text-primary-700 ring-primary-100',
  accent: 'bg-accent-50 text-accent-700 ring-accent-100',
  success: 'bg-success-50 text-success-700 ring-success-100',
  info: 'bg-info-50 text-info-700 ring-info-100',
};

const sizes = {
  sm: 'h-9 w-9 text-small',
  md: 'h-12 w-12 text-body',
  lg: 'h-16 w-16 text-h3',
  xl: 'h-20 w-20 text-h2',
};

export const supplierInitials = (name) =>
  name
    .split(/\s+/)
    .filter((word) => /^[A-ZÀ-Ý]/.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join('');

/** Monogram logo from the supplier's initials (decorative). */
export function SupplierLogo({ supplier, size = 'md', className }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-card font-bold ring-1 ring-inset',
        styles[supplier.logoColor] ?? styles.primary,
        sizes[size],
        className
      )}
    >
      {supplierInitials(supplier.name)}
    </span>
  );
}
