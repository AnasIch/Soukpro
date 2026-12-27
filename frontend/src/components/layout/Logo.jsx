import { useId } from 'react';
import { Link } from 'react-router-dom';
import { cn } from 'utils/cn';

const BAG_PATH =
  'M7.4 11.4h17.2a1.8 1.8 0 0 1 1.79 1.63l1.08 11.9a2.6 2.6 0 0 1-2.59 2.82H7.12a2.6 2.6 0 0 1-2.59-2.82l1.08-11.9a1.8 1.8 0 0 1 1.79-1.63Z';

/** SoukPro logo: shopping-bag mark + wordmark. `tone="light"` on dark backgrounds; `iconOnly` hides the wordmark. */
export function Logo({ tone = 'dark', iconOnly = false, className }) {
  const clipId = useId();
  const isLight = tone === 'light';

  return (
    <Link
      to="/"
      aria-label="SoukPro, accueil"
      className={cn('focus-ring inline-flex items-center gap-2 rounded-control', className)}
    >
      <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <path d={BAG_PATH} />
          </clipPath>
        </defs>
        {/* Handle */}
        <path
          d="M11.2 11.2V8.2a4.8 4.8 0 0 1 9.6 0v3"
          fill="none"
          className={isLight ? 'stroke-content-inverse' : 'stroke-content'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Inner corner wave + leaf in brand accent */}
        <g clipPath={`url(#${clipId})`}>
          <path
            d="M14.5 29c1.2-3.8 2.8-6 5.4-7.2 2.4-1.1 4.8-2.9 7.2-6.8l1.2 14Z"
            className="fill-accent"
          />
          <path
            d="M14.7 22.8c-2.6-.1-4.5-1.8-4.8-4.4 2.7 0 4.6 1.7 4.8 4.4Z"
            className="fill-accent"
          />
          <path
            d="M15.1 22.3c.2-1.8 1.2-3 2.7-3.4.1 1.7-.9 2.9-2.7 3.4Z"
            className="fill-accent"
          />
        </g>
        {/* Bag outline in brand primary */}
        <path
          d={BAG_PATH}
          fill="none"
          className={isLight ? 'stroke-primary-300' : 'stroke-primary'}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={cn(
          'text-h3 font-bold tracking-tight',
          iconOnly && 'sr-only',
          isLight ? 'text-content-inverse' : 'text-content'
        )}
      >
        Souk<span className={isLight ? 'text-primary-300' : 'text-primary'}>Pro</span>
      </span>
    </Link>
  );
}
