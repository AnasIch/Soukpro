import { useReveal } from 'hooks/useReveal';
import { revealDelayStyle, revealEndsAfter } from 'utils/motion';

/**
 * Reveals its content once, when scrolled into view: fades in, rises 28px
 * and un-blurs (CSS in styles/motion.css). Hidden only once JavaScript has
 * run, and never with reduced motion.
 *
 * - `delay`: stagger step index (delay = delay × 90ms + base)
 * - `base`: extra delay in ms
 * - `scale`: also grows from 96%
 * - `variant`: 'up' (default) | 'scale' | 'fade' (no movement) |
 *   'image' (unmasks from the bottom while settling from a slight zoom) |
 *   'draw-x' (a rule drawn from the start edge)
 */
export function Reveal({ as: Tag = 'div', delay = 0, base = 0, scale = false, variant, style, children, ...props }) {
  const [ref] = useReveal({ endsAfter: revealEndsAfter(delay, base) });
  return (
    <Tag
      ref={ref}
      data-reveal={variant ?? (scale ? 'scale' : 'up')}
      style={{ ...revealDelayStyle(delay, base), ...style }}
      {...props}
    >
      {children}
    </Tag>
  );
}
