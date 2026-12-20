# shadcn/ui primitives

Sources copied from shadcn/ui (https://ui.shadcn.com, MIT) and adapted for
SoukPro. They are building blocks for `src/components/admin/`; pages should
use the admin components or the kit in `src/components/ui/` first.

Adaptations, keep them when adding a component:

- JavaScript, React 19 (`ref` is a prop, no `forwardRef`), imports from
  `src/` (`lib/utils`, never `@/`). File names stay lowercase like upstream.
- Colors come from `src/styles/shadcn-theme.css` (mapped onto the tokens).
  shadcn's `accent` is NOT mapped (amber here): use `muted` for hover and
  focus highlights.
- Radius: `rounded-control` (8px), `rounded-card` (12px), `rounded-inner`
  (6px). Never `rounded-sm/md/lg` (their Tailwind values are used elsewhere).
- Layers: `z-dropdown` for menus and popovers, `z-modal` for dialogs and
  sheets (toasts stay above with `z-toast`). Shadows: `shadow-overlay`,
  `shadow-modal`.
- Focus: `.focus-ring`. Buttons: the kit `Button` through `asChild`.
- French default labels ("Fermer"…).
