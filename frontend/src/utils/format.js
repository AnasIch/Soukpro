// French number formatting with a narrow no-break space for thousands
// ("1 289,50 MAD"), the usual style for prices in Morocco.
const priceFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'MAD',
  minimumFractionDigits: 2,
});

// Whole dirhams, for totals and KPIs where centimes are noise.
const roundedPriceFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'MAD',
  maximumFractionDigits: 0,
});
const compactFormatter = new Intl.NumberFormat('fr-FR', { notation: 'compact', maximumFractionDigits: 1 });

const numberFormatter = new Intl.NumberFormat('fr-FR');
const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const ratingFormatter = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const formatPrice = (amount) => priceFormatter.format(amount);
export const formatPriceRounded = (amount) => roundedPriceFormatter.format(amount);
export const formatNumber = (value) => numberFormatter.format(value);
/** "2026-12-18" or a Date → "18 déc. 2026". Date-only strings are read as local dates. */
export function formatDate(value) {
  const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return dateFormatter.format(date);
}
const relativeFormatter = new Intl.RelativeTimeFormat('fr-FR', { numeric: 'auto' });
const RELATIVE_STEPS = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
];

/** "il y a 5 minutes", "hier", "il y a 3 semaines"; "à l’instant" under a minute. */
export function formatRelativeTime(value, now = new Date()) {
  const seconds = (new Date(value).getTime() - now.getTime()) / 1000;
  const step = RELATIVE_STEPS.find(([, size]) => Math.abs(seconds) >= size);
  if (!step) return 'à l’instant';
  const [unit, size] = step;
  return relativeFormatter.format(Math.round(seconds / size), unit);
}

/** "18 déc. 2026, 14:05" */
export const formatDateTime = (value) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(
    new Date(value)
  );

/** Short axis labels: 12 500 → "12,5 k", 1 200 000 → "1,2 M". */
export const formatCompactNumber = (value) => compactFormatter.format(value);
export const formatRating = (value) => ratingFormatter.format(value);

/** "1 bidon", "10 bidons", "20 kg": the product's unit of sale for a quantity. */
export function formatQuantity(product, quantity) {
  const plural = product.unitPlural ?? pluralUnit(product.unit);
  return `${formatNumber(quantity)} ${quantity > 1 ? plural : product.unit}`;
}

/**
 * Volume pricing shown on the product page: the base price from the
 * minimum order, then -4 % from 3× and -8 % from 10× that quantity.
 */
export function getPriceTiers(product) {
  const round = (value) => Math.round(value * 2) / 2;
  return [
    { from: product.minQuantity, price: product.price },
    { from: product.minQuantity * 3, price: round(product.price * 0.96) },
    { from: product.minQuantity * 10, price: round(product.price * 0.92) },
  ];
}

/** Unit price for a quantity, using the matching tier. */
export function unitPriceFor(product, quantity) {
  return getPriceTiers(product).reduce((price, tier) => (quantity >= tier.from ? tier.price : price), product.price);
}

/** French plural of a sales unit: kg stays, -s/-x/-z stay, -eau → -eaux, else +s. */
export function pluralUnit(unit) {
  if (unit === 'kg' || /[sxz]$/.test(unit)) return unit;
  if (unit.endsWith('eau')) return `${unit}x`;
  return `${unit}s`;
}
