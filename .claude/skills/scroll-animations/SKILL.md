---
name: scroll-animations
description: How to add scroll-triggered and entrance animations in SoukPro with the CSS + IntersectionObserver motion system (Reveal, Stagger, SplitHeading, CountUp, meters, typewriter chat, parallax, Ken Burns, hover lift, button sheen, navbar), with reduced-motion support. Use when a section, card grid, hero, heading, number or interactive element should animate.
---

> Paths are relative to `frontend/` (the React app); the Spring Boot API lives in `backend/`.

# Motion in SoukPro (CSS + IntersectionObserver)

Three parts:
- `src/styles/motion.css`: variables (top of file), hidden states, transitions, keyframes, navbar.
- `src/hooks/`: `useReveal`, `useCountUp`, `useParallax`, `useScrollFrame` / `useScrolled`, `useTypewriterSequence`, `usePrefersReducedMotion`.
- `src/components/motion/`: `<Reveal>`, `<Stagger>` + `<StaggerItem>`, `<SplitHeading>`, `<CountUp>`, `<RingMeter>`, `<Gauge>`, `<TypedText>`, `<TypingDots>`.

JavaScript mirrors of the timings live in `src/utils/motion.js` (`REVEAL`, `SPLIT`).

**Framer Motion is kept only** for the AuthLayout panels and auth screens, `AnimatePresence` (enter/exit of mounted elements such as Modal, Dropdown, Toast, filter chips, the cart badge) and `layoutId` (navbar underline, role switch). Never use it for scroll reveals, parallax or counters.

## Rules

- Animate only `opacity`, `transform`, `filter` and `clip-path`. SVG meters may animate `stroke-dashoffset`, which only affects paint. Never animate width, height, top/left, padding or box-shadow (hover shadows fade in on a pseudo-element: `.hover-lift`).
- Hidden starting states exist only under `html.js` (added in `src/index.js`) and `prefers-reduced-motion: no-preference`. Without JavaScript, or with reduced motion, everything is visible and static. Count-ups show the final number and typed chats show the full text.
- Above-the-fold content (hero) starts its entrance on mount through the same observer. Never gate it behind a scroll.
- Reveals play once. After the transition, `.reveal-done` hands transitions back to the element's own classes, so hover effects on a revealed card work.
- Scroll handling goes through the ONE shared rAF-throttled passive listener (`useScrollFrame`). Write to refs or CSS variables; never set React state per scroll event (`useScrolled` only re-renders when its boolean flips).
- Never combine `aspect-ratio` with `min-height` on a full-width block. `document.documentElement.scrollWidth` must never exceed the viewport (320–2560px): sections whose content moves sideways need `overflow-x-clip`.
- Native scrolling only (no Lenis). `scroll-behavior: smooth` is on unless the user reduces motion; `scroll-padding-top` keeps anchors below the navbar.

## Building blocks

| Need | Use |
|---|---|
| Fade, rise 28px and un-blur on enter (1.1s, `cubic-bezier(.22,1,.36,1)`) | `<Reveal>`; `delay` = step index (× 90ms), `base` = extra ms, `scale` grows from 96% |
| Other entrances | `<Reveal variant="fade" \| "image" \| "draw-x">` (image: unmasks from the bottom with a slight zoom; draw-x: a rule drawn from the start edge) |
| Grid or list one item after another | `<Stagger as="ul">` with direct `<StaggerItem as="li">` children. Items are numbered automatically and the delay stops growing after 8 items. Change `key` to replay |
| Heading whose words rise from masks (1.2s, 70ms per word) | `<SplitHeading as="h1" base={120}>`. Nested spans and `<br>` are kept. Put a gradient on a nested span (`className="text-gradient"`): the class moves onto each word |
| Number counting up (easeOutQuart, 2s, French format) | `<CountUp value={1200} suffix="+" decimals={0} />` or `useCountUp(value, { start: revealed })` |
| Ring or half-circle meter | `<RingMeter value={92} label="92 % de fournisseurs vérifiés">{centre}</RingMeter>`, `<Gauge …>` |
| Simulated chat | `useTypewriterSequence(script, { startDelay: 1500 })`: dots for 650ms, then 2 characters every 14ms. Render every message from the start, invisible while pending, through `<TypedText text shown status>` (invisible ghost copy), so the card never changes height. Two hooks = two simultaneous sequences |
| Parallax | `const ref = useParallax({ speed: 0.12, max: 60 })` on a media element inside an overflow-hidden frame. `cssVar: true` writes `--parallax` instead of the transform; combine it with `.parallax-media` (translate + 1.08 overscale). Off below `md` and with reduced motion |
| Ambient | `.ken-burns` (slow zoom on background images), `.float-chip` / `.float-chip-delayed` |
| Hover | `.hover-lift` (rise 6px, larger shadow fades in), `.sheen` (diagonal highlight sweeps across a button) |
| Your own JS effect on enter | `const [ref, revealed] = useReveal()` |

## Patterns

- **Section**: `<SplitHeading as="h2">` for the title, `<Reveal base={150}>` for the intro, `<Stagger>` for the cards.
- **Dashboards** (later phase): keep motion subtle. Use a staggered card reveal on load, count-up numbers and meters/charts drawing in. No parallax or split headings.
- **Navbar** (`components/layout/Navbar.jsx`): transparent at the top. After 20px it turns frosted (blur 18px, saturate 140%, bottom line) and tightens by clipping the surface, never by changing height. On mobile the burger morphs into an X and opens a full-screen menu whose links stagger in (`.site-header__menu-item` with `--d`).
- **Route change**: `MainLayout` keys `<main className="page-enter">` by pathname, so a CSS fade-and-rise replays on each new page (query-string changes such as filters do not replay it).

## Testing

`src/setupTests.js` makes every test a reduced-motion user and reports every observed element as visible, so content is final at once. To test the animated path, mock `window.matchMedia` to return `matches: false` and use fake timers (see `components/motion/motion.test.jsx`).
