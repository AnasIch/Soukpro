// French number formatting with a narrow no-break space for thousands
// ("1 289,50 MAD"), the usual style for prices in Morocco.
const priceFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'MAD',
  minimumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('fr-FR');
const ratingFormatter = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const formatPrice = (amount) => priceFormatter.format(amount);
export const formatNumber = (value) => numberFormatter.format(value);
export const formatRating = (value) => ratingFormatter.format(value);

/** "1 bidon", "10 bidons", "20 kg": the product's unit of sale for a quantity. */
export function formatQuantity(product, quantity) {
  const plural = product.unitPlural ?? (/[sxz]$/.test(product.unit) ? product.unit : `${product.unit}s`);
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
