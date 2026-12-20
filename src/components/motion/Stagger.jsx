import { motion } from 'framer-motion';
import { presets, stagger, viewportOnce } from 'utils/motion';

/**
 * Container that reveals its <StaggerItem> children one after another.
 * `step`: seconds between items. `trigger`: "view" (default) or "mount".
 */
export function Stagger({
  as = 'div',
  step = 0.08,
  delay = 0,
  trigger = 'view',
  className,
  children,
  ...props
}) {
  const Tag = motion[as] ?? motion.div;
  const triggerProps =
    trigger === 'mount'
      ? { animate: 'visible' }
      : { whileInView: 'visible', viewport: viewportOnce };

  return (
    <Tag className={className} variants={stagger(step, delay)} initial="hidden" {...triggerProps} {...props}>
      {children}
    </Tag>
  );
}

/** One staggered child. `preset` as in <Reveal>. */
export function StaggerItem({ as = 'div', preset = 'fadeUp', className, children, ...props }) {
  const Tag = motion[as] ?? motion.div;
  return (
    <Tag className={className} variants={presets[preset]} {...props}>
      {children}
    </Tag>
  );
}
