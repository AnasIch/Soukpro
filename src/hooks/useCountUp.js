import { useEffect, useState } from 'react';
import { formatNumber } from 'utils/format';
import { easeOutQuart, prefersReducedMotion } from 'utils/motion';

/** French formatting for counters: "12 500", or "4,8" with `decimals`. */
export const formatCount = (value, decimals = 0) =>
  decimals
    ? new Intl.NumberFormat('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
    : formatNumber(Math.round(value));

/**
 * Animates a number from 0 to `value` with easeOutQuart once `start` is true
 * (pass `revealed` from useReveal). Returns the French-formatted text
 * ("12 500", "4,8"). Reduced motion: the final value at once.
 */
export function useCountUp(value, { start = true, duration = 2000, decimals = 0 } = {}) {
  const [current, setCurrent] = useState(() => (prefersReducedMotion() ? value : 0));

  useEffect(() => {
    if (!start) return undefined;
    if (prefersReducedMotion()) {
      setCurrent(value);
      return undefined;
    }
    let frame;
    const startedAt = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      setCurrent(value * easeOutQuart(progress));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [start, value, duration]);

  return formatCount(current, decimals);
}
