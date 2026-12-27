import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CategoryCard } from 'components/category/CategoryCard';
import { toneOf } from 'components/category/categoryTones';
import { ArrowRightIcon } from 'components/ui';
import { ROUTES } from 'data/navigation';
import { useCatalogue } from 'hooks/useCatalogue';
import { cn } from 'utils/cn';
import { duration, ease } from 'utils/motion';

/**
 * Desktop navbar panel listing every family and its categories as compact
 * cards (same CategoryCard as the home page). Opened by the chevron button
 * next to the "Catégories" link; rendered inside <AnimatePresence>.
 */
export const CategoriesMenu = forwardRef(function CategoriesMenu({ id, onNavigate }, ref) {
  const { categoryFamilies } = useCatalogue();
  return (
    <motion.div
      ref={ref}
      id={id}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, transition: { duration: duration.fast } }}
      transition={{ duration: duration.slow, ease: ease.emphasized }}
      className="glass absolute inset-x-gutter top-full z-dropdown mt-2 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-card p-6 shadow-overlay"
    >
      <div className="grid gap-x-6 gap-y-8 lg:grid-cols-3 xl:grid-cols-5">
        {categoryFamilies.map((family) => {
          const Icon = family.icon;
          return (
            <div key={family.id}>
              <p className="flex items-center gap-2 text-meta font-semibold uppercase tracking-eyebrow text-content-secondary">
                <span className={cn('flex h-6 w-6 items-center justify-center rounded-full', toneOf(family.tone).tint)} aria-hidden="true">
                  {Icon && <Icon className="h-4 w-4" />}
                </span>
                {family.label}
              </p>
              <ul className="mt-3 space-y-2">
                {family.categories.map((category) => (
                  <li key={category.slug}>
                    <CategoryCard category={category} variant="compact" headingAs="p" showDescription={false} lift={false} onNavigate={onNavigate} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex justify-end border-t border-line pt-4">
        <Link
          to={ROUTES.categories}
          onClick={onNavigate}
          className="focus-ring flex items-center gap-1.5 rounded-control px-2 py-1 text-label font-semibold text-primary-700 hover:text-primary-800"
        >
          Voir toutes les catégories
          <ArrowRightIcon className="h-4 w-4 rtl:rotate-180" />
        </Link>
      </div>
    </motion.div>
  );
});
