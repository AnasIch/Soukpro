import { getPageRange } from './pagination';

test('shows every page when there are few', () => {
  expect(getPageRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
});

test('collapses the end near the start', () => {
  expect(getPageRange(1, 12)).toEqual([1, 2, 3, 4, 5, 'ellipsis-end', 12]);
});

test('collapses both sides in the middle', () => {
  expect(getPageRange(6, 12)).toEqual([1, 'ellipsis-start', 5, 6, 7, 'ellipsis-end', 12]);
});

test('collapses the start near the end', () => {
  expect(getPageRange(12, 12)).toEqual([1, 'ellipsis-start', 8, 9, 10, 11, 12]);
});
