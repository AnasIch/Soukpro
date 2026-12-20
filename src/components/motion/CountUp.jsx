import { formatCount, useCountUp } from 'hooks/useCountUp';
import { useReveal } from 'hooks/useReveal';

/**
 * Counts from 0 to `value` (easeOutQuart, 2s, French formatting) the first
 * time it is revealed. Screen readers get the final value; reduced-motion
 * users see it at once.
 */
export function CountUp({ value, prefix = '', suffix = '', decimals = 0, duration = 2000, className }) {
  const [ref, revealed] = useReveal();
  const text = useCountUp(value, { start: revealed, duration, decimals });

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true" className="tabular-nums">
        {prefix}
        {text}
        {suffix}
      </span>
      <span className="sr-only">{`${prefix}${formatCount(value, decimals)}${suffix}`}</span>
    </span>
  );
}
