import { cn } from 'lib/utils';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

const sizes = { sm: 'h-8 w-8 text-meta', md: 'h-10 w-10 text-small', lg: 'h-14 w-14 text-h3' };

/** Initials in a circle (decorative: the name is always written next to it). */
export function UserAvatar({ name, size = 'sm', className }) {
  return (
    <span
      className={cn('flex shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-800', sizes[size], className)}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
