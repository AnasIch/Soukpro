// Motion values shared by JavaScript.
//
// Scroll reveals, split headings, count-ups, parallax and hover effects are
// CSS + IntersectionObserver (src/styles/motion.css, src/hooks/useReveal.js,
// src/components/motion/). Framer Motion is kept only for the AuthLayout
// panels, AnimatePresence (enter/exit of mounted elements) and layoutId; the
// Framer values below serve those. Durations and easings mirror the
// transition tokens in src/styles/tokens.css.

export const duration = { fast: 0.15, base: 0.2, slow: 0.3 };

export const ease = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.22, 1, 0.36, 1],
};

// Mirrors the variables at the top of src/styles/motion.css (milliseconds).
export const REVEAL = {
  duration: 1100, // --reveal-duration
  step: 90, // --reveal-step: delay between staggered items
  maxSteps: 8, // long grids stop adding delay after this many items
};

export const SPLIT = {
  duration: 1200, // --split-duration
  step: 70, // --split-step: delay between words
};

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** True when the user asks for reduced motion (false where matchMedia is missing). */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.(REDUCED_MOTION_QUERY).matches);

/** easeOutQuart, for count-ups. */
export const easeOutQuart = (t) => 1 - (1 - t) ** 4;

/** Inline CSS variables for a staggered element: `--d` (step index) and `--base` (ms). */
export const revealDelayStyle = (delay = 0, base = 0) => ({
  ...(delay ? { '--d': delay } : null),
  ...(base ? { '--base': `${base}ms` } : null),
});

/** How long a reveal takes to finish, so transitions can be handed back to the element. */
export const revealEndsAfter = (maxDelay = 0, base = 0) => REVEAL.duration + maxDelay * REVEAL.step + base + 50;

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
