import { Link } from 'react-router-dom';
import { cn } from 'utils/cn';

/** SoukPro logo: market-stall mark + wordmark. `tone="light"` on dark backgrounds; `iconOnly` hides the wordmark. */
export function Logo({ tone = 'dark', iconOnly = false, className }) {
  return (
    <Link
      to="/"
      aria-label="SoukPro, accueil"
      className={cn('focus-ring inline-flex items-center gap-2 rounded-control', className)}
    >
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <path d="M7 12.5 9.2 8h13.6l2.2 4.5" fill="none" className="stroke-content-inverse" strokeWidth="2" strokeLinejoin="round" />
        <path
          d="M7 12.5c0 1.5 1.2 2.5 2.75 2.5s2.75-1 2.75-2.5c0 1.5 1.2 2.5 2.75 2.5h1.5c1.55 0 2.75-1 2.75-2.5 0 1.5 1.2 2.5 2.75 2.5S25 14 25 12.5"
          fill="none"
          className="stroke-content-inverse"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M9 16v8h14v-8" fill="none" className="stroke-content-inverse" strokeWidth="2" strokeLinejoin="round" />
        <rect x="14" y="19" width="4" height="5" rx="0.5" className="fill-accent" />
      </svg>
      <span
        className={cn(
          'text-h3 font-bold tracking-tight',
          iconOnly && 'sr-only',
          tone === 'light' ? 'text-content-inverse' : 'text-content'
        )}
      >
        Souk<span className={tone === 'light' ? 'text-primary-300' : 'text-primary'}>Pro</span>
      </span>
    </Link>
  );
}
