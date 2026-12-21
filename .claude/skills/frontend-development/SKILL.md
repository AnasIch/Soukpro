---
name: frontend-development
description: How to write React code in SoukPro — file placement, component patterns, state, data fetching, styling and testing. Use when adding or changing components, pages, hooks, context or services.
---

> Paths are relative to `frontend/` (the React app); the Spring Boot API lives in `backend/`.

# Frontend development in SoukPro

## Where code goes

- Reusable UI → `src/components/<Name>.jsx` (or `<Name>/index.jsx` when it has sub-parts)
- Route screens → `src/pages/<Name>Page.jsx`; shells → `src/layouts/`
- Route table → `src/routes/` (requires `react-router-dom`; ask before installing)
- API calls → `src/services/<domain>Service.js`, returning plain data, no JSX
- Shared state → `src/context/<Name>Context.jsx` exporting a provider and a `use<Name>` hook
- Logic reused by 2+ components → `src/hooks/use<Thing>.js`
- Mock/static data → `src/data/`; pure helpers → `src/utils/`

## Component rules

- Function components, named export plus default export for pages.
- Props destructured in the signature; give defaults there.
- Keep components under ~150 lines; split when they grow.
- Lists need stable `key`s from data ids, not array indexes.
- Derive values instead of duplicating them in state.
- Local state first; lift to context only when several distant components need it (e.g. cart).

## Styling

- Tailwind classes with design-system tokens (see the `soukpro-design-system` skill).
- Conditional classes via a small `cn()` helper in `src/utils/cn.js` (join truthy strings).
- Mobile-first: base classes for mobile, `sm:`/`md:`/`lg:` for larger screens.

## Data

- Services return Promises; components consume them through hooks that expose `{ data, loading, error }`.
- Always render loading, empty and error states.
- Format MAD prices with `Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' })` in a util.

## Testing

- React Testing Library, file next to the component: `Name.test.jsx`.
- Query by role/label text, as a user would; avoid test ids unless necessary.
- Run once with `CI=true npm test`.

## Before finishing

- `npm run build` compiles without warnings you introduced.
- No unused imports (CRA's ESLint warns).
