# SoukPro

SoukPro is a React web app for a Moroccan-inspired marketplace ("souk").

## Stack

- React 19, bootstrapped with Create React App (`react-scripts` 5)
- Tailwind CSS 3 (`tailwind.config.js`, directives in `src/index.css`)
- Framer Motion 15 for animation (see the `scroll-animations` skill)
- Plain JavaScript (`.js` / `.jsx`), no TypeScript
- Imports are absolute from `src/` (`jsconfig.json` → `baseUrl: "src"`): `import { Button } from 'components/Button'`
- Fonts (Inter, Playfair Display) load from Google Fonts in `public/index.html`; base body styles live in `src/index.css`
- Not installed yet: a router (`react-router-dom`). Ask before adding dependencies.

## Commands

- `npm start`: dev server on http://localhost:3000
- `npm run build`: production build into `build/`
- `npm test`: Jest + React Testing Library in watch mode (`CI=true npm test` for a single run)

## Source layout (`src/`)

| Folder        | Holds |
|---------------|-------|
| `assets/`     | Images, icons, fonts |
| `components/` | Reusable UI pieces (`Button`, `ProductCard`), one component per folder or file, PascalCase |
| `pages/`      | One component per route (`HomePage`, `ProductPage`) |
| `layouts/`    | Page shells (header, footer, sidebar) wrapping pages |
| `data/`       | Static/mock data (product lists, categories) |
| `routes/`     | Route definitions |
| `services/`   | API calls and external integrations; no JSX |
| `hooks/`      | Custom hooks, named `useSomething` |
| `context/`    | React context providers (cart, auth, theme) |
| `styles/`     | Global CSS beyond Tailwind (fonts, keyframes) |
| `utils/`      | Pure helpers (formatting prices, slugs) |

## Conventions

- Function components and hooks only.
- Style with Tailwind utility classes using the design tokens in `tailwind.config.js`; no hard-coded hex colors in components.
- Components stay presentational; data fetching lives in `services/` and is consumed via hooks.
- Prices are in Moroccan dirham (MAD); format through a helper in `utils/`.
- Copy may later need French and Arabic (RTL): prefer logical spacing (`ms-*`, `me-*`, `ps-*`, `pe-*`) over `ml-*`/`mr-*`.

## Project skills (`.claude/skills/`)

- `soukpro-design-system`: colors, type, spacing, component styles
- `frontend-development`: code structure and React patterns
- `ui-ux-design`: layout, accessibility, marketplace UX
- `scroll-animations`: Framer Motion scroll and entrance animations
