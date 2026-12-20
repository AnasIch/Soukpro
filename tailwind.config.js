/**
 * Every value here points at a CSS variable defined in src/styles/tokens.css.
 * Change design values there, not here.
 *
 * @type {import('tailwindcss').Config}
 */

const color = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;
// shadcn/ui aliases: `--name` (no `color-` prefix), see shadcn-theme.css.
const alias = (name) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (name, steps) =>
  Object.fromEntries(steps.map((step) => [step, color(`${name}-${step}`)]));

const BRAND_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const status = (name) => ({
  ...scale(name, [50, 100, 200, 700]),
  DEFAULT: color(name),
});

const textStyle = (name, { weight, tracking } = {}) => [
  `var(--font-size-${name})`,
  {
    lineHeight: `var(--line-height-${name})`,
    ...(weight && { fontWeight: `var(--font-weight-${weight})` }),
    ...(tracking && { letterSpacing: `var(--tracking-${name})` }),
  },
];

module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    // Keep in sync with the breakpoint comment in tokens.css.
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      colors: {
        primary: {
          ...scale('primary', BRAND_STEPS),
          DEFAULT: color('primary-600'),
          foreground: alias('primary-foreground'),
        },
        accent: { ...scale('accent', BRAND_STEPS), DEFAULT: color('accent-500') },
        navy: {
          DEFAULT: color('navy'),
          light: color('navy-light'),
          lighter: color('navy-lighter'),
          muted: color('navy-muted'),
        },
        surface: {
          DEFAULT: color('surface'),
          raised: color('surface-raised'),
          muted: color('surface-muted'),
        },
        line: { DEFAULT: color('line'), strong: color('line-strong') },
        content: {
          DEFAULT: color('content'),
          secondary: color('content-secondary'),
          muted: color('content-muted'),
          inverse: color('content-inverse'),
        },
        success: status('success'),
        warning: status('warning'),
        danger: status('danger'),
        info: status('info'),

        // shadcn/ui semantic names (aliases in src/styles/shadcn-theme.css),
        // used by src/components/shadcn. No `accent` here: see that file.
        background: alias('background'),
        foreground: alias('foreground'),
        card: { DEFAULT: alias('card'), foreground: alias('card-foreground') },
        popover: { DEFAULT: alias('popover'), foreground: alias('popover-foreground') },
        secondary: { DEFAULT: alias('secondary'), foreground: alias('secondary-foreground') },
        muted: { DEFAULT: alias('muted'), foreground: alias('muted-foreground') },
        destructive: { DEFAULT: alias('destructive'), foreground: alias('destructive-foreground') },
        border: alias('border'),
        input: alias('input'),
        ring: alias('ring'),
        sidebar: {
          DEFAULT: alias('sidebar'),
          foreground: alias('sidebar-foreground'),
          primary: alias('sidebar-primary'),
          'primary-foreground': alias('sidebar-primary-foreground'),
          accent: alias('sidebar-accent'),
          'accent-foreground': alias('sidebar-accent-foreground'),
          border: alias('sidebar-border'),
          ring: alias('sidebar-ring'),
        },
        chart: Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, color(`chart-${n}`)])),
      },
      fontFamily: {
        sans: 'var(--font-sans)',
      },
      fontSize: {
        display: textStyle('display', { weight: 'bold', tracking: true }),
        h1: textStyle('h1', { weight: 'bold', tracking: true }),
        h2: textStyle('h2', { weight: 'semibold', tracking: true }),
        h3: textStyle('h3', { weight: 'semibold' }),
        'body-lg': textStyle('body-lg'),
        body: textStyle('body'),
        small: textStyle('small'),
        label: textStyle('label', { weight: 'medium' }),
        meta: textStyle('meta', { weight: 'medium', tracking: true }),
      },
      fontWeight: {
        normal: 'var(--font-weight-regular)',
        medium: 'var(--font-weight-medium)',
        semibold: 'var(--font-weight-semibold)',
        bold: 'var(--font-weight-bold)',
      },
      letterSpacing: {
        eyebrow: 'var(--tracking-eyebrow)',
      },
      spacing: {
        gutter: 'var(--space-gutter)',
        section: 'var(--space-section)',
        card: 'var(--space-card)',
      },
      borderRadius: {
        control: 'var(--radius-control)',
        card: 'var(--radius-card)',
        modal: 'var(--radius-modal)',
        inner: 'var(--radius-inner)',
      },
      boxShadow: {
        control: 'var(--shadow-control)',
        card: 'var(--shadow-card)',
        'card-hover': 'var(--shadow-card-hover)',
        overlay: 'var(--shadow-overlay)',
        modal: 'var(--shadow-modal)',
        glass: 'var(--shadow-glass)',
      },
      backdropBlur: {
        glass: 'var(--blur-glass)',
        overlay: 'var(--blur-overlay)',
      },
      maxWidth: {
        container: 'var(--container-max)',
        'container-narrow': 'var(--container-narrow)',
      },
      transitionDuration: {
        fast: 'var(--duration-fast)',
        base: 'var(--duration-base)',
        slow: 'var(--duration-slow)',
      },
      transitionTimingFunction: {
        standard: 'var(--ease-standard)',
        emphasized: 'var(--ease-emphasized)',
      },
      zIndex: {
        dropdown: 'var(--z-dropdown)',
        sticky: 'var(--z-sticky)',
        modal: 'var(--z-modal)',
        toast: 'var(--z-toast)',
      },
    },
  },
  // tailwindcss-animate: enter/exit keyframes for Radix (data-state) in
  // src/components/shadcn. Reduced motion is handled in styles/motion.css.
  plugins: [require('tailwindcss-animate')],
};
