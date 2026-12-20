import { motion } from 'framer-motion';
import { presets, viewportOnce } from 'utils/motion';

/**
 * Animates its children once, when scrolled into view (`trigger="view"`,
 * default) or as soon as it mounts (`trigger="mount"`, for above-the-fold
 * content). `preset`: fadeUp | fadeIn | scaleIn | slideLeft | slideRight |
 * imageReveal (see utils/motion.js).
 */
export function Reveal({
  as = 'div',
  preset = 'fadeUp',
  delay = 0,
  trigger = 'view',
  className,
  children,
  ...props
}) {
  const Tag = motion[as] ?? motion.div;
  const base = presets[preset];
  const variants = delay
    ? { ...base, visible: { ...base.visible, transition: { ...base.visible.transition, delay } } }
    : base;
  const triggerProps =
    trigger === 'mount'
      ? { animate: 'visible' }
      : { whileInView: 'visible', viewport: viewportOnce };

  return (
    <Tag className={className} variants={variants} initial="hidden" {...triggerProps} {...props}>
      {children}
    </Tag>
  );
}
