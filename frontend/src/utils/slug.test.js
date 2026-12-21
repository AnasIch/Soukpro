import { slugify, uniqueSlug } from './slug';

test('slugify strips accents and punctuation', () => {
  expect(slugify('Thé, Café & Sucre')).toBe('the-cafe-sucre');
  expect(slugify('  Produits laitiers & Œufs ')).toBe('produits-laitiers-oeufs');
});

test('uniqueSlug adds a suffix when taken', () => {
  expect(uniqueSlug('Boissons', ['boissons', 'boissons-2'])).toBe('boissons-3');
});
