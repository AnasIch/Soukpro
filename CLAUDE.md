# SoukPro

SoukPro is a React web app for a professional B2B marketplace (Morocco). UI language: French.

## Stack

- React 19, bootstrapped with Create React App (`react-scripts` 5)
- Tailwind CSS 3 (`tailwind.config.js`, directives in `src/index.css`)
- Motion: a CSS + IntersectionObserver system for reveals, split headings, count-ups, meters, parallax and hover effects (`src/styles/motion.css`, `src/hooks/`, `src/components/motion/`; see the `scroll-animations` skill). Framer Motion 15 is kept only for the AuthLayout panels and auth screens, `AnimatePresence` (enter/exit) and `layoutId`. No smooth-scroll library: native scrolling
- Lucide React (`lucide-react`) for icons, alongside the older hand-drawn set in `components/ui/icons.jsx`
- Auth is mock-only: `services/authService.js` (localStorage) behind `context/AuthContext`; screens in `components/auth/`, shell in `layouts/AuthLayout.jsx`
- Plain JavaScript (`.js` / `.jsx`), no TypeScript
- Imports are absolute from `src/` (`jsconfig.json` → `baseUrl: "src"`): `import { Button } from 'components/Button'`
- Design tokens in `src/styles/tokens.css` (mapped in `tailwind.config.js`), aligned with the Stitch design system: primary #2F3FBF, accent #F2A33A (light amber: navy text on it, never white), surface #FAF7F2, sidebar navy #121A3A; the previous values are kept in a rollback comment at the top of the file. UI kit in `src/components/ui/` (see the `soukpro-design-system` skill)
- Font: Inter, from Google Fonts in `public/index.html`; base body styles live in `src/index.css`
- React Router 7 (`react-router-dom`): routes in `src/routes/AppRoutes.jsx`; unbuilt pages fall through to `ComingSoonPage`. Ask before adding other dependencies.
- Jest note: `package.json` maps `react-router/dom` for CRA's old Jest, and `src/setupTests.js` stubs `matchMedia` (reduced motion on), `IntersectionObserver`, scrolling and `TextEncoder`.

## Commands

- `npm start`: dev server on http://localhost:3000
- `npm run build`: production build into `build/`
- `npm test`: Jest + React Testing Library in watch mode (`CI=true npm test` for a single run)

## Source layout (`src/`)

| Folder        | Holds |
|---------------|-------|
| `assets/`     | Images, icons, fonts |
| `components/` | `ui/` = design-system kit, `motion/` = animation building blocks, `layout/` = Navbar/Footer/Logo, plus feature folders (`landing/`, `product/`, `supplier/`), PascalCase |
| `pages/`      | One component per route (`HomePage`, `ProductPage`) |
| `layouts/`    | Page shells (header, footer, sidebar) wrapping pages |
| `data/`       | Mock data and content (products, categories, suppliers, landing copy, navigation/routes) — never inline large datasets in JSX |
| `routes/`     | Route definitions |
| `services/`   | API calls and external integrations; no JSX |
| `hooks/`      | Custom hooks, named `useSomething` |
| `context/`    | React context providers (cart, auth, theme) |
| `styles/`     | `tokens.css` design tokens and other global CSS |
| `utils/`      | Pure helpers (formatting prices, slugs) |
| `dev/`        | Development-only screens (`DesignSystemPreview`), not shipped as real pages |

## Conventions

- Function components and hooks only.
- Style with Tailwind classes built from the design tokens; no hard-coded hex colors, font sizes or shadows in components.
- Components stay presentational; data fetching lives in `services/` and is consumed via hooks.
- Prices are in Moroccan dirham (MAD); format through a helper in `utils/`.
- Copy may later need French and Arabic (RTL): prefer logical spacing (`ms-*`, `me-*`, `ps-*`, `pe-*`) over `ml-*`/`mr-*`.

## Project skills (`.claude/skills/`)

- `soukpro-design-system`: tokens and the UI kit
- `frontend-development`: code structure and React patterns
- `ui-ux-design`: layout, accessibility, marketplace UX
- `scroll-animations`: the CSS + IntersectionObserver motion system (reveals, split headings, count-ups, parallax, navbar)
