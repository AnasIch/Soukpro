import { AnimatePresence, motion } from 'framer-motion';
import { XIcon } from 'components/ui';
import { MOQ_OPTIONS, RATING_OPTIONS, STOCK_OPTIONS } from 'data/catalogue';
import { getCategory } from 'data/categories';
import { getSupplier } from 'data/suppliers';
import { formatNumber } from 'utils/format';
import { duration, ease } from 'utils/motion';

const labelOf = (options, value) => options.find((option) => option.value === value)?.label ?? value;

/** One removable chip per active filter value: [{ id, label, patch }]. */
export function getFilterChips(filters, { hideCategories = false } = {}) {
  const chips = [];
  const list = (key, label) =>
    filters[key].forEach((value) =>
      chips.push({ id: `${key}:${value}`, label: label(value), patch: { [key]: filters[key].filter((v) => v !== value) } })
    );

  if (filters.q) chips.push({ id: 'q', label: `« ${filters.q} »`, patch: { q: '' } });
  if (!hideCategories) list('categories', (slug) => getCategory(slug)?.name ?? slug);
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    const min = filters.minPrice !== null ? formatNumber(filters.minPrice) : '0';
    const max = filters.maxPrice !== null ? formatNumber(filters.maxPrice) : '∞';
    chips.push({ id: 'price', label: `${min} – ${max} MAD`, patch: { minPrice: null, maxPrice: null } });
  }
  list('stock', (value) => labelOf(STOCK_OPTIONS, value));
  if (filters.verified) chips.push({ id: 'verified', label: 'Fournisseurs vérifiés', patch: { verified: false } });
  list('suppliers', (id) => getSupplier(id)?.name ?? id);
  if (filters.maxMoq !== null) {
    chips.push({ id: 'moq', label: `Min. ${labelOf(MOQ_OPTIONS, filters.maxMoq).toLowerCase()}`, patch: { maxMoq: null } });
  }
  if (filters.region) chips.push({ id: 'region', label: filters.region, patch: { region: '' } });
  list('cities', (city) => city);
  list('brands', (brand) => `Marque : ${brand}`);
  if (filters.minRating !== null) {
    chips.push({ id: 'rating', label: `Note ${labelOf(RATING_OPTIONS, filters.minRating)}`, patch: { minRating: null } });
  }
  return chips;
}

export function ActiveFilterChips({ chips, onRemove, onClear }) {
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ul className="contents" aria-label="Filtres actifs">
        <AnimatePresence initial={false}>
          {chips.map((chip) => (
            <motion.li
              key={chip.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: duration.base, ease: ease.standard }}
            >
              <button
                type="button"
                onClick={() => onRemove(chip.patch)}
                aria-label={`Retirer le filtre ${chip.label}`}
                className="focus-ring inline-flex h-8 items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50 pe-2 ps-3 text-small text-primary-800 transition-colors duration-fast hover:border-primary-300 hover:bg-primary-100"
              >
                {chip.label}
                <XIcon className="h-3.5 w-3.5" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <button
        type="button"
        onClick={onClear}
        className="focus-ring ms-1 rounded-sm text-small font-medium text-content-secondary underline-offset-4 hover:text-content hover:underline"
      >
        Tout effacer
      </button>
    </div>
  );
}
