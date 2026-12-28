import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Skeleton } from 'components/ui';
import { getCategoryPhoto } from 'data/categories';
import { ROUTES } from 'data/navigation';
import { cn } from 'utils/cn';
import { unsplash } from 'utils/images';
import { offersLabel, toneOf } from './categoryTones';

const cardFocus =
  'focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-surface';
const iconMotion =
  'transition-[background-color,color,transform] duration-base ease-emphasized group-hover:scale-110 group-focus-within:scale-110 motion-reduce:transition-colors motion-reduce:group-hover:scale-100 motion-reduce:group-focus-within:scale-100';
const arrowMotion =
  'transition-[transform,color] duration-base ease-emphasized group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 motion-reduce:group-hover:translate-x-0';

/**
 * Category card: a photo when the category has one (default variant), a tinted icon (family color), the name, one short
 * line, the number of offers. The whole card is one link (the name's link
 * stretches over it: one tab stop, focus ring on the card). Hover: rises
 * 6px, the icon grows and takes the family color, the arrow moves 4px.
 *
 * - `variant`: 'default' (categories page grid) | 'compact' (home page,
 *   navbar menu: one row, icon at the start)
 * - `headingAs`: h3 under a section h2 (default); 'p' inside menus
 * - `showDescription` (compact only): show the short line
 * - `lift`: hover lift; off in dense menus (background change instead)
 */
export function CategoryCard({ category, variant = 'default', headingAs: Heading = 'h3', showDescription = true, lift = true, onNavigate, className }) {
  const Icon = category.icon;
  const tone = toneOf(category.family?.tone);
  const link = (
    <Link
      to={ROUTES.category(category.slug)}
      onClick={onNavigate}
      className="outline-none after:absolute after:inset-0 after:rounded-card"
    >
      {category.name}
    </Link>
  );

  if (variant === 'compact') {
    return (
      <article
        className={cn(
          'group relative flex h-full items-center gap-4 rounded-card border border-line bg-surface-raised p-3 pe-4',
          lift ? 'hover-lift shadow-card' : 'transition-colors duration-fast hover:bg-surface-muted',
          cardFocus,
          className
        )}
      >
        <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-control', tone.tint, tone.active, iconMotion)} aria-hidden="true">
          {Icon && <Icon className="h-6 w-6" />}
        </span>
        <div className="min-w-0 flex-1">
          <Heading className="truncate text-body font-semibold text-content">{link}</Heading>
          {showDescription && <p className="mt-0.5 line-clamp-1 text-small text-content-secondary">{category.shortDescription}</p>}
          <p className="mt-0.5 text-meta text-content-muted">{offersLabel(category.productCount)}</p>
        </div>
        <ArrowRight className={cn('h-5 w-5 shrink-0 text-content-muted group-hover:text-primary-700', arrowMotion)} aria-hidden="true" />
      </article>
    );
  }

  const photoId = getCategoryPhoto(category.slug);
  const photo = photoId && unsplash(photoId, { width: 480, height: 240 });

  return (
    <article
      className={cn(
        'hover-lift group relative flex h-full flex-col rounded-card border border-line bg-surface-raised p-5 shadow-card',
        cardFocus,
        className
      )}
    >
      {photo && (
        <img src={photo.src} srcSet={photo.srcSet} alt="" width="480" height="240" loading="lazy" className="mb-5 aspect-[2/1] w-full rounded-control object-cover" />
      )}
      <span className={cn('flex h-14 w-14 items-center justify-center rounded-card', tone.tint, tone.active, iconMotion)} aria-hidden="true">
        {Icon && <Icon className="h-7 w-7" />}
      </span>
      <Heading className="mt-5 text-h3 font-semibold text-content">{link}</Heading>
      <p className="mt-1.5 line-clamp-2 text-small text-content-secondary">{category.shortDescription}</p>
      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="text-small text-content-muted">
          <span className="font-semibold tabular-nums text-content">{category.productCount}</span>
          {offersLabel(category.productCount).replace(/^\d+/, '')}
        </span>
        <span className="flex items-center gap-1 text-small font-semibold text-primary-700" aria-hidden="true">
          Explorer
          <ArrowRight className={cn('h-4 w-4', arrowMotion)} />
        </span>
      </div>
    </article>
  );
}

/** Loading placeholder with the same size as a default CategoryCard. */
export function CategoryCardSkeleton({ variant = 'default' }) {
  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-4 rounded-card border border-line bg-surface-raised p-3" aria-hidden="true">
        <Skeleton className="h-12 w-12 shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="w-2/3" />
          <Skeleton variant="text" className="w-1/3" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col rounded-card border border-line bg-surface-raised p-5" aria-hidden="true">
      <Skeleton className="h-14 w-14 rounded-card" />
      <Skeleton variant="text" className="mt-5 h-5 w-3/4" />
      <Skeleton variant="text" lines={2} className="mt-3" />
      <div className="mt-6 flex justify-between">
        <Skeleton variant="text" className="w-1/4" />
        <Skeleton variant="text" className="w-1/5" />
      </div>
    </div>
  );
}
