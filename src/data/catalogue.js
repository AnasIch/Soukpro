// Catalogue options: sorting, filter choices and page size.

export const PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: 'popularity', label: 'Popularité' },
  { value: 'newest', label: 'Nouveautés' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
];

export const DEFAULT_SORT = 'popularity';

export const STOCK_OPTIONS = [
  { value: 'in_stock', label: 'En stock' },
  { value: 'low', label: 'Stock limité' },
  { value: 'out', label: 'Rupture de stock' },
];

// "Commande minimum jusqu'à N unités": keeps offers the buyer can afford.
export const MOQ_OPTIONS = [
  { value: 5, label: "Jusqu'à 5 unités" },
  { value: 10, label: "Jusqu'à 10 unités" },
  { value: 25, label: "Jusqu'à 25 unités" },
];

export const RATING_OPTIONS = [
  { value: 4.5, label: '4,5 et plus' },
  { value: 4, label: '4 et plus' },
  { value: 3.5, label: '3,5 et plus' },
];
