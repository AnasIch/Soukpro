// Framer Motion values. Durations and easings mirror the transition tokens in
// src/styles/tokens.css (Framer Motion needs numbers, not CSS variables).

export const duration = { fast: 0.15, base: 0.2, slow: 0.3 };

export const ease = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.22, 1, 0.36, 1],
};

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.emphasized } },
};

export const stagger = (step = 0.06) => ({
  hidden: {},
  visible: { transition: { staggerChildren: step } },
});

export const viewportOnce = { once: true, margin: '0px 0px -10% 0px' };
