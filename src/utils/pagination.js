const range = (start, end) =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i);

/**
 * Pages to show in a pagination bar, with 'ellipsis-start' / 'ellipsis-end'
 * markers. Always shows the first and last page, and `siblings` pages on
 * each side of the current one. The result always has the same length once
 * there are enough pages, so the bar does not jump around.
 */
export function getPageRange(current, total, siblings = 1) {
  const slots = siblings * 2 + 5; // first, last, current, two ellipses
  if (total <= slots) return range(1, total);

  const left = Math.max(current - siblings, 1);
  const right = Math.min(current + siblings, total);
  const showStartEllipsis = left > 3;
  const showEndEllipsis = right < total - 2;
  const edgeCount = 3 + siblings * 2;

  if (!showStartEllipsis) return [...range(1, edgeCount), 'ellipsis-end', total];
  if (!showEndEllipsis) return [1, 'ellipsis-start', ...range(total - edgeCount + 1, total)];
  return [1, 'ellipsis-start', ...range(left, right), 'ellipsis-end', total];
}
