import { cn } from './utils';

test('keeps a SoukPro font size next to a text color', () => {
  expect(cn('text-label text-content')).toBe('text-label text-content');
});

test('lets a later class win for the same property', () => {
  expect(cn('text-small', 'text-meta')).toBe('text-meta');
  expect(cn('rounded-control', 'rounded-card')).toBe('rounded-card');
  expect(cn('shadow-card', 'shadow-overlay')).toBe('shadow-overlay');
  expect(cn('p-card', 'p-4')).toBe('p-4');
  expect(cn('bg-surface-raised', 'bg-muted')).toBe('bg-muted');
});

test('skips falsy values', () => {
  expect(cn('a', false && 'b', null, ['c'])).toBe('a c');
});
