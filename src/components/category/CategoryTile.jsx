import { Link } from 'react-router-dom';
import { ArrowRightIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { formatNumber } from 'utils/format';
import { unsplash } from 'utils/images';

/** Compact horizontal category link: thumbnail, name, description, count. */
export function CategoryTile({ category }) {
  const image = unsplash(category.photo, { width: 96, height: 96 });
  return (
    <Link
      to={ROUTES.category(category.slug)}
      className="focus-ring group flex h-full items-center gap-4 rounded-card border border-line bg-surface-raised p-3 pe-4 transition-[border-color,box-shadow] duration-base hover:border-line-strong hover:shadow-card-hover"
    >
      <span className="block h-20 w-20 shrink-0 overflow-hidden rounded-control bg-surface-muted">
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt=""
          width="96"
          height="96"
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-slow ease-emphasized group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold text-content">{category.name}</span>
        <span className="mt-0.5 line-clamp-2 text-small text-content-secondary">{category.description}</span>
        <span className="mt-1 block text-meta text-content-muted">{formatNumber(category.productCount)} produits</span>
      </span>
      <ArrowRightIcon className="h-5 w-5 shrink-0 text-content-muted transition-[transform,color] duration-base group-hover:translate-x-1 group-hover:text-primary rtl:rotate-180 rtl:group-hover:-translate-x-1" />
    </Link>
  );
}
