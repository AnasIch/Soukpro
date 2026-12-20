import { formatCompactNumber, formatDate, formatRelativeTime, formatNumber, formatPrice, formatPriceRounded, formatQuantity, formatRating, getPriceTiers, unitPriceFor } from './format';

// Intl uses a narrow no-break space (U+202F) as the thousands separator.
const normalize = (text) => text.replace(/[  ]/g, ' ');

test('formats prices in MAD, French style', () => {
  expect(normalize(formatPrice(1289.5))).toBe('1 289,50 MAD');
});

test('formats plain numbers with French thousands separators', () => {
  expect(normalize(formatNumber(25000))).toBe('25 000');
});

test('formats ratings with one decimal', () => {
  expect(formatRating(4)).toBe('4,0');
  expect(formatRating(4.75)).toBe('4,8');
});

test('formats quantities with the unit of sale, singular or plural', () => {
  expect(formatQuantity({ unit: 'bidon' }, 1)).toBe('1 bidon');
  expect(formatQuantity({ unit: 'bidon' }, 10)).toBe('10 bidons');
  expect(formatQuantity({ unit: 'colis' }, 10)).toBe('10 colis');
  expect(formatQuantity({ unit: 'kg', unitPlural: 'kg' }, 20)).toBe('20 kg');
});

test('volume tiers lower the unit price from 3× and 10× the minimum order', () => {
  const product = { price: 100, minQuantity: 10 };
  expect(getPriceTiers(product)).toEqual([
    { from: 10, price: 100 },
    { from: 30, price: 96 },
    { from: 100, price: 92 },
  ]);
  expect(unitPriceFor(product, 29)).toBe(100);
  expect(unitPriceFor(product, 30)).toBe(96);
  expect(unitPriceFor(product, 250)).toBe(92);
});

test('formats rounded prices and compact axis numbers', () => {
  expect(normalize(formatPriceRounded(12480.6))).toBe('12 481 MAD');
  expect(normalize(formatCompactNumber(12500))).toBe('12,5 k');
});

test('formats dates the French way', () => {
  expect(formatDate('2026-12-18')).toBe('18 déc. 2026');
});

test('formats relative times in French', () => {
  const now = new Date('2026-12-20T12:00:00');
  expect(formatRelativeTime('2026-12-20T11:59:40', now)).toBe('à l’instant');
  expect(formatRelativeTime('2026-12-20T11:55:00', now)).toBe('il y a 5 minutes');
  expect(formatRelativeTime('2026-12-19T12:00:00', now)).toBe('hier');
});

test('formatQuantity uses the French plural of the unit', () => {
  const { formatQuantity } = require('./format');
  const plain = (value) => value.replace(/\s/g, ' ');
  expect(plain(formatQuantity({ unit: 'carton' }, 1))).toBe('1 carton');
  expect(plain(formatQuantity({ unit: 'carton' }, 12))).toBe('12 cartons');
  expect(plain(formatQuantity({ unit: 'plateau' }, 3))).toBe('3 plateaux');
  expect(plain(formatQuantity({ unit: 'colis' }, 2))).toBe('2 colis');
  expect(plain(formatQuantity({ unit: 'kg' }, 5))).toBe('5 kg');
});
