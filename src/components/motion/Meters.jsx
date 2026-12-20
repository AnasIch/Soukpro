import { useReveal } from 'hooks/useReveal';
import { cn } from 'utils/cn';

const tones = {
  primary: 'stroke-primary',
  accent: 'stroke-accent',
  success: 'stroke-success',
  inverse: 'stroke-content-inverse',
};

const clampPercent = (value, max) => Math.max(0, Math.min(100, (value / max) * 100));

/**
 * Ring meter: a full circle drawn to `value / max` when revealed
 * (stroke-dashoffset, styles/motion.css). `label` names it for screen
 * readers; `children` (e.g. <CountUp>) sit in the centre, decorative.
 */
export function RingMeter({ value, max = 100, size = 120, stroke = 10, tone = 'primary', label, className, children }) {
  const [ref] = useReveal({ endsAfter: 2100 });
  const radius = (size - stroke) / 2;
  const centre = size / 2;
  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={cn('meter relative inline-grid shrink-0 place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx={centre} cy={centre} r={radius} fill="none" strokeWidth={stroke} className="stroke-line" />
        <circle
          cx={centre}
          cy={centre}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          pathLength="100"
          className={cn('meter-arc', tones[tone])}
          style={{ '--meter-to': 100 - clampPercent(value, max) }}
        />
      </svg>
      <div className="relative text-center" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}

/** Half-circle gauge, same behaviour as <RingMeter>; `children` sit under the arc's centre. */
export function Gauge({ value, max = 100, width = 180, stroke = 12, tone = 'primary', label, className, children }) {
  const [ref] = useReveal({ endsAfter: 2100 });
  const radius = (width - stroke) / 2;
  const height = width / 2 + stroke / 2;
  const arc = `M ${stroke / 2} ${width / 2} A ${radius} ${radius} 0 0 1 ${width - stroke / 2} ${width / 2}`;
  return (
    <div ref={ref} role="img" aria-label={label} className={cn('meter relative inline-block shrink-0', className)} style={{ width }}>
      <svg viewBox={`0 0 ${width} ${height}`} className="block w-full" aria-hidden="true">
        <path d={arc} fill="none" strokeWidth={stroke} strokeLinecap="round" className="stroke-line" />
        <path
          d={arc}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          pathLength="100"
          className={cn('meter-arc', tones[tone])}
          style={{ '--meter-to': 100 - clampPercent(value, max) }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}
