import { Children, cloneElement, isValidElement } from 'react';
import { useReveal } from 'hooks/useReveal';
import { REVEAL, revealDelayStyle, revealEndsAfter } from 'utils/motion';

/**
 * Container whose direct <StaggerItem> children reveal one after another
 * (90ms apart) when the container enters the viewport. Items are numbered
 * automatically; after `maxSteps` items the delay stops growing, so long
 * grids never wait. `base`: delay in ms before the first item.
 * Put hover effects on the item's content or the item itself: transitions
 * are handed back to the item once the reveal has finished.
 */
export function Stagger({ as: Tag = 'div', base = 0, maxSteps = REVEAL.maxSteps, style, children, ...props }) {
  let index = -1;
  const items = Children.map(children, (child) => {
    if (!isValidElement(child) || child.type !== StaggerItem) return child;
    index += 1;
    return child.props.delay === undefined ? cloneElement(child, { delay: Math.min(index, maxSteps) }) : child;
  });
  const [ref] = useReveal({ endsAfter: revealEndsAfter(Math.max(0, Math.min(index, maxSteps)), base) });

  return (
    <Tag ref={ref} data-reveal-group="" style={{ ...revealDelayStyle(0, base), ...style }} {...props}>
      {items}
    </Tag>
  );
}

/** One staggered child of <Stagger>. `scale` or `variant` ('up' | 'scale' | 'fade') as in <Reveal>. */
export function StaggerItem({ as: Tag = 'div', delay = 0, scale = false, variant, style, children, ...props }) {
  return (
    <Tag data-reveal-item={variant ?? (scale ? 'scale' : 'up')} style={{ ...revealDelayStyle(delay), ...style }} {...props}>
      {children}
    </Tag>
  );
}
