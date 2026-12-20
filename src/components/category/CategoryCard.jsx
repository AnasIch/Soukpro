import { Link } from 'react-router-dom';
import { ArrowRightIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { formatNumber } from 'utils/format';
import { unsplash } from 'utils/images';

/** Large category card for the categories page: photo, name, description, count. */
export function CategoryCard({ category }) {
  const image = unsplash(category.photo, { width: 480, height: 300 });
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface-raised transition-[border-color,box-shadow] duration-base focus-within:border-primary-300 hover:border-line-strong hover:shadow-card-hover">
      <div className="overflow-hidden bg-surface-muted">
        <img
          src={image.src}
          srcSet={image.srcSet}
          alt={category.alt}
          width="480"
          height="300"
          loading="lazy"
          decoding="async"
          className="aspect-[16/10] w-full object-cover transition-transform duration-slow ease-emphasized group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-h3 text-content">
          <Link
            to={ROUTES.category(category.slug)}
            className="outline-none transition-colors duration-fast after:absolute after:inset-0 group-hover:text-primary-700 focus-visible:after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-primary-500"
          >
            {category.name}
          </Link>
        </h2>
        <p className="mt-2 text-small text-content-secondary">{category.description}</p>
        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="text-meta text-content-muted">
            <span className="font-semibold tabular-nums text-content">{formatNumber(category.productCount)}</span> produits disponibles
          </span>
          <span className="flex items-center gap-1 text-small font-medium text-primary-700">
            Explorer
            <ArrowRightIcon className="h-4 w-4 transition-transform duration-base group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </span>
        </div>
      </div>
    </article>
  );
}
