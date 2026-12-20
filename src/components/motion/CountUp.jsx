import { useEffect, useRef, useState } from 'react';
import { animate, useInView, useReducedMotion } from 'framer-motion';
import { formatNumber } from 'utils/format';
import { ease } from 'utils/motion';

/**
 * Counts from 0 to `value` the first time it scrolls into view. Screen
 * readers get the final value; reduced-motion users see it immediately.
 */
export function CountUp({ value, prefix = '', suffix = '', duration = 1.6, className }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(reduceMotion ? value : 0);

  useEffect(() => {
    if (!inView) return undefined;
    if (reduceMotion) {
      setDisplay(value);
      return undefined;
    }
    const controls = animate(0, value, {
      duration,
      ease: ease.emphasized,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value, duration]);

  const finalText = `${prefix}${formatNumber(value)}${suffix}`;

  return (
    <span ref={ref} className={className}>
      <span aria-hidden="true" className="tabular-nums">
        {prefix}
        {formatNumber(display)}
        {suffix}
      </span>
      <span className="sr-only">{finalText}</span>
    </span>
  );
}
