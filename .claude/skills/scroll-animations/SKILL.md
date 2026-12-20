---
name: scroll-animations
description: How to add scroll-triggered and entrance animations in SoukPro with Framer Motion (reveal on enter, staggered grids, subtle parallax), with reduced-motion support. Use when a section, card grid, hero or interactive element should animate.
---

# Scroll animations in SoukPro (Framer Motion)

Library: `framer-motion` (v15, supports React 19). Import from `'framer-motion'`.

## Rules

- Motion supports content, never delays it: durations 0.3–0.7s, ease-out, translate ≤ 24px.
- Animate only `opacity` and transforms (`x`, `y`, `scale`); never `width`, `height`, `top`, `left`.
- Scroll reveals play once: `viewport={{ once: true }}`.
- Respect reduced motion: wrap the app once in `<MotionConfig reducedMotion="user">`; use `useReducedMotion()` to drop parallax entirely.
- The hero and anything above the fold is visible on first paint: no `initial={{ opacity: 0 }}` there.
- Keep shared variants in `src/utils/motion.js`, not inline everywhere.

## Implemented building blocks (use these first)

- `src/utils/motion.js`: `presets` (fadeUp, fadeUpSmall for dense grids, fadeIn, scaleIn, slideLeft, slideRight, imageReveal), `stagger()`, `viewportOnce`, `pageTransition`, `duration`, `ease`.
- `src/components/motion/`: `<Reveal preset trigger="view|mount" delay>`, `<Stagger step delay trigger>` + `<StaggerItem preset>`, `<CountUp value suffix>`.
- Sections that slide content sideways need `overflow-x-clip` so off-screen starting positions don't widen the page on mobile.

## Original pattern notes: `src/utils/motion.js`

```js
export const ease = [0.22, 1, 0.36, 1];

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

export const stagger = (step = 0.06) => ({
  hidden: {},
  visible: { transition: { staggerChildren: step } },
});

export const viewportOnce = { once: true, margin: '0px 0px -10% 0px' };
```

## Reveal component: `src/components/Reveal.jsx`

```jsx
import { motion } from 'framer-motion';
import { fadeUp, viewportOnce } from 'utils/motion';

export function Reveal({ as = 'div', className, children }) {
  const Tag = motion[as] ?? motion.div;
  return (
    <Tag className={className} variants={fadeUp} initial="hidden"
         whileInView="visible" viewport={viewportOnce}>
      {children}
    </Tag>
  );
}
```

## Patterns

- **Section reveal**: wrap heading and body in `<Reveal>`.
- **Staggered grid**: parent `motion.ul` with `variants={stagger()}`, `initial="hidden"`, `whileInView="visible"`, `viewport={viewportOnce}`; children `motion.li` with `variants={fadeUp}`. For long grids, stagger per row, not per item.
- **Hover/tap on cards and buttons**: `whileHover={{ y: -4 }}`, `whileTap={{ scale: 0.98 }}`; keep CSS `transition-shadow` for shadows.
- **Parallax**: decorative backgrounds only, `useScroll` + `useTransform` mapping to ≤ 20% of scroll; skip when `useReducedMotion()` is true or below `md`.
- **Page transitions**: `MainLayout` keys `<motion.main>` by pathname with `pageTransition` (enter only, no exit wait, so navigation is never blocked; query-string changes such as filters do not replay it).
