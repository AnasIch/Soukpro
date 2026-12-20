// Framer Motion values. Durations and easings mirror the transition tokens in
// src/styles/tokens.css (Framer Motion needs numbers, not CSS variables).
// With <MotionConfig reducedMotion="user"> (App.js), movement (x, y, scale)
// is skipped for users who ask for reduced motion; fades still play.

export const duration = { fast: 0.15, base: 0.2, slow: 0.3, reveal: 0.6 };

export const ease = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.22, 1, 0.36, 1],
};

const reveal = { duration: duration.reveal, ease: ease.emphasized };

// Entrance presets, used by <Reveal> and <StaggerItem> via `preset="…"`.
export const presets = {
  fadeUp: {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: reveal },
  },
  // Short rise for dense grids (product cards) and list items.
  fadeUpSmall: {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: ease.emphasized } },
  },
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.8, ease: ease.standard } },
  },
  scaleIn: {
    hidden: { opacity: 0, scale: 0.94 },
    visible: { opacity: 1, scale: 1, transition: reveal },
  },
  slideLeft: {
    hidden: { opacity: 0, x: -40 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: ease.emphasized } },
  },
  slideRight: {
    hidden: { opacity: 0, x: 40 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: ease.emphasized } },
  },
  // Image reveal: unmasks from the bottom while settling from a slight zoom.
  imageReveal: {
    hidden: { opacity: 0, clipPath: 'inset(12% 0% 0% 0% round 16px)', scale: 1.06 },
    visible: {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0% round 16px)',
      scale: 1,
      transition: { duration: 1, ease: ease.emphasized },
    },
  },
};

export const fadeUp = presets.fadeUp;

export const stagger = (step = 0.08, delayChildren = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren: step, delayChildren } },
});

// Page enter: a short fade and rise when the route changes.
export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.3, ease: ease.emphasized },
};

export const viewportOnce = { once: true, margin: '0px 0px -10% 0px' };

// ── Authentication split screen (layouts/AuthLayout.jsx) ────────────────
// The promo and form panels trade sides with a slow ease-in-out "travel";
// the form content leaves first, then the new content follows the panel.
export const authMotion = {
  panel: { duration: 0.9, ease: [0.76, 0, 0.24, 1] },
  // A slight dip in scale while the promo panel travels.
  panelScale: { duration: 0.9, times: [0, 0.5, 1], ease: 'easeInOut' },
  // `custom`: 'toRegister' | 'toLogin' | 'same' (no side change).
  content: {
    initial: (kind) => ({
      opacity: 0,
      x: kind === 'toRegister' ? 48 : kind === 'toLogin' ? -48 : 0,
      y: kind === 'same' ? 12 : 0,
      scale: kind === 'same' ? 1 : 0.98,
    }),
    animate: (kind) => ({
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: { duration: 0.5, delay: kind === 'same' ? 0 : 0.25, ease: ease.emphasized },
    }),
    exit: (kind) => ({
      opacity: 0,
      x: kind === 'toRegister' ? -48 : kind === 'toLogin' ? 48 : 0,
      y: kind === 'same' ? -8 : 0,
      scale: kind === 'same' ? 1 : 0.98,
      transition: { duration: 0.22, ease: ease.standard },
    }),
  },
  // Promo text swap.
  promoText: {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.35, ease: ease.emphasized } },
    exit: { opacity: 0, y: -8, transition: { duration: 0.25, ease: ease.standard } },
  },
};
