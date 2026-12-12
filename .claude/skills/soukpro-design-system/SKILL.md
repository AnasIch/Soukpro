---
name: soukpro-design-system
description: SoukPro's visual language — color tokens, typography, spacing, radii, shadows and base component styles. Use whenever creating or restyling any SoukPro UI so it stays consistent with tailwind.config.js.
---

# SoukPro design system

The source of truth is `tailwind.config.js`. Use its tokens through Tailwind classes; never hard-code hex values in components. If a needed token is missing, add it to the config first.

## Mood

Warm, crafted, trustworthy: Moroccan souk materials (terracotta clay, saffron, zellige tile blue/green, sand) on calm neutral backgrounds. Ornament is a restrained accent, never wallpaper.

## Color tokens

| Token        | Use |
|--------------|-----|
| `terracotta` | Primary brand color: main buttons, active states, links |
| `saffron`    | Highlights: badges, promotions, ratings |
| `zellige`    | Secondary accent: info, secondary buttons, category chips |
| `sand`       | Backgrounds and surfaces (`sand-50` page, `sand-100` cards/sections) |
| `ink`        | Text and borders (`ink-900` headings, `ink-700` body, `ink-500` muted, `ink-200` borders) |

Each scale runs 50–900; 500 is the base, 600 for hover, 700 for pressed.
Status: use Tailwind's `emerald` (success), `amber` (warning), `rose` (error).
Body text on `sand-50` must be `ink-700` or darker (WCAG AA 4.5:1).

## Typography

- Headings: `font-display` (serif, e.g. "Playfair Display"), weights 600–700
- Body/UI: `font-sans` (e.g. "Inter"), weights 400–600
- Scale: `text-sm` meta, `text-base` body, `text-lg` lead, `text-2xl`/`text-3xl` section titles, `text-4xl`–`text-6xl` hero
- Prices: `font-sans font-semibold tabular-nums`

## Spacing, radius, elevation

- 4px grid (Tailwind default). Section padding `py-16 md:py-24`; container `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Radius: `rounded-lg` controls, `rounded-2xl` cards, `rounded-full` chips/avatars
- Shadows: `shadow-soft` cards at rest, `shadow-lift` on hover. No hard black shadows.

## Base components

- **Primary button**: `bg-terracotta-500 hover:bg-terracotta-600 active:bg-terracotta-700 text-white rounded-lg px-5 py-2.5 font-medium focus-visible:ring-2 focus-visible:ring-terracotta-300`
- **Secondary button**: `border border-ink-200 text-ink-900 hover:bg-sand-100`
- **Card**: `bg-white rounded-2xl shadow-soft hover:shadow-lift transition-shadow`
- **Badge**: `bg-saffron-100 text-saffron-800 text-xs font-semibold rounded-full px-2.5 py-0.5`
- **Input**: `border border-ink-200 rounded-lg px-3 py-2 focus:border-terracotta-500 focus:ring-2 focus:ring-terracotta-100`
