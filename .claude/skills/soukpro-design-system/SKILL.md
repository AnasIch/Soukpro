---
name: soukpro-design-system
description: SoukPro's B2B design system — color, typography, spacing, radius, shadow, glass and motion tokens, and the UI kit in src/components/ui (Button, Input, PasswordInput, Textarea, Checkbox, Select, Badge, StatusBadge, Breadcrumbs, Card, StatCard, Modal/Sheet, Dropdown, SearchBar, Pagination, LoadingSpinner, Skeleton, EmptyState, Toast) and the admin blocks in src/components/admin (DataTable, charts) and the area shell in src/components/dashboard. Use whenever creating or restyling any SoukPro UI.
---

> Paths are relative to `frontend/` (the React app); the Spring Boot API lives in `backend/`.

# SoukPro design system

Professional B2B marketplace: modern, clean, premium but simple. Strong hierarchy, generous whitespace, one primary action per view.

## Where things live

- **Tokens**: `src/styles/tokens.css` (CSS variables, the source of truth). Change values there only.
- **Tailwind mapping**: `tailwind.config.js` exposes every token as a class.
- **Shared CSS**: `src/index.css` has the body base, `.focus-ring` and `.container-page`.
- **UI kit**: `src/components/ui/`. Import from `'components/ui'`.
- **Toasts**: `ToastProvider` / `useToast` in `src/context/ToastContext.jsx`.
- **Motion values**: transition tokens in `tokens.css`; reveal/split/parallax variables at the top of `src/styles/motion.css`, mirrored for JavaScript in `src/utils/motion.js` (see the `scroll-animations` skill).
- **Live preview**: `src/dev/DesignSystemPreview.jsx` (run `npm start`).

Never hard-code hex values, pixel font sizes or ad-hoc shadows in components. If a token is missing, add it to `tokens.css` and map it in `tailwind.config.js`.

## Colors

| Class | Value | Use |
|---|---|---|
| `primary` (600) | #2F3FBF blue (Stitch) | Main buttons, links, active states. Hover `primary-700`, pressed `primary-800`, focus ring `primary-500`, containers `primary-50`/`100`. Full 50–950 scale. White text passes AA on 500 and darker. |
| `accent` (500) | #F2A33A amber (Stitch) | Highlights only: promo badges, small emphasis, illustrations. A light color: text ON `accent`/`accent-400` must be `navy` or `content` (white is 2.1:1, fails). As text on white or light tints use `accent-700`+; `accent-600` only for large text and gradients. |
| `navy` / `navy-light` / `navy-lighter` / `navy-muted` | #121A3A (Stitch) / #252C4A / #414861 / #A5A8B4 | Sidebar background, hover/active item, dividers, secondary text. |
| `surface` / `surface-raised` / `surface-muted` | #FAF7F2 warm (Stitch) / #FFF / #F0ECE5 | Page / cards, inputs, modals, glass base / hover, wells. |
| `line` / `line-strong` | #E5E0D7 / #D2CBC0 (warm, from surface) | Borders / input borders. |
| `content` / `-secondary` / `-muted` / `-inverse` | #0F172A / #475569 / #5C6B81 / #FFF | Headings and body / descriptions / metadata, placeholders / on dark. |
| `success` `warning` `danger` `info` | #16A34A #EAB308 #DC2626 #2563EB | Status. Each also has 50, 100, 200 (tints) and 700 (text on tints). |

Opacity works: `bg-primary/10`, `ring-danger/20`.

## Typography (Inter)

| Class | Role | Size (mobile → desktop) |
|---|---|---|
| `text-display` | Hero / display headings | 36 → 48 → 56px, bold |
| `text-h1` | Page heading | 28 → 32 → 36px, bold |
| `text-h2` | Section heading | 22 → 24 → 28px, semibold |
| `text-h3` | Card / subsection heading | 18px, semibold |
| `text-body-lg` | Lead paragraph | 18px |
| `text-body` | Body text (default) | 16px |
| `text-small` | Secondary text | 14px |
| `text-label` | Form labels, buttons | 14px, medium |
| `text-meta` | Metadata, badges | 12px, medium |

Sizes respond through the tokens, so no `md:text-…` is needed. Section labels above titles ("eyebrows") use `text-meta font-semibold uppercase tracking-eyebrow text-primary-700`. Each class sets its own weight; override with `font-*` if needed.

## Spacing, layout, shape

- 4px grid (Tailwind default scale) plus semantic tokens: `px-gutter` (page side padding), `py-section` (between sections), `p-card`.
- Page width: `.container-page` (max 1280px, centered, gutter padding). Forms: `max-w-container-narrow`.
- Breakpoints: `sm` 640, `md` 768 (tablet), `lg` 1024 (desktop), `xl` 1280, `2xl` 1536.
- Radius: `rounded-control` (8px) buttons/inputs, `rounded-card` (12px) cards/menus/toasts, `rounded-modal` (16px), `rounded-inner` (6px) items inside menus and segmented controls, `rounded-full` badges.
- Glass: the `.glass` class (index.css) = `surface-raised` at 70% + `backdrop-blur-glass` + 1px light border + `shadow-glass` (inset highlight). Use it for cards and panels over photos or tinted sections, toasts and the dashboard topbar. No warm tint.
- Shadows: `shadow-control`, `shadow-card`, `shadow-card-hover`, `shadow-overlay` (menus, toasts), `shadow-modal`, `shadow-glass`. Blur: `backdrop-blur-glass`, `backdrop-blur-overlay`.
- Focus: `.focus-ring` on light surfaces, `.focus-ring-dark` on navy (sidebar, footer).
- Layers: `z-dropdown`, `z-sticky`, `z-modal`, `z-toast`.
- Transitions: `duration-fast|base|slow`, `ease-standard|emphasized`.

## Components (src/components/ui)

- **Button**: `variant` primary | accent (amber, navy text) | secondary | outline | ghost | danger, plus inverse | inverse-outline on dark/primary backgrounds; primary, accent and inverse get a hover sheen, all press in slightly; `as={Link} to=…` renders a link styled as a button; `size` sm | md | lg (md = 44px touch target, sm for dense desktop only); `loading`, `disabled`, `fullWidth`, `leftIcon`, `rightIcon`, `iconOnly` (requires `aria-label`).
- **Input / Select**: `label`, `hint`, `error`, `required`, `disabled`; label, hint and error are wired with `aria-describedby` / `aria-invalid`. Select is native; `options=[{value,label}]`, `placeholder`. Input also takes `leftIcon` (decorative, at the start) and `endAdornment` (interactive, at the end).
- **PasswordInput**: Input with a show/hide toggle (`aria-pressed`). **Textarea**: same props as Input, plus `maxLength` shows a counter. **Checkbox**: `label` (may contain links), `error`.
- **Badge**: `variant` neutral | primary | accent | success | warning | danger | info; `size` sm | md; `dot`; an icon may be the first child.
- **StatusBadge**: `status` = an order status key from `data/orderStatuses.js` (PENDING, ACCEPTED, PREPARING, SHIPPED, DELIVERED, REFUSED, CANCELLED): French label, icon, color. `kind="supplier" | "user"` for account statuses (`data/accountStatuses.js`).
- **Card** (+ `CardHeader`, `CardFooter`): `variant` default | glass | muted | outline; `padding` none | sm | md | lg; `interactive` adds the 6px hover lift (`.hover-lift`; use with `as="a"`, `as={Link}` or `as="button"`).
- **StatCard**: `label`, `value` (+ `prefix`, `suffix`, `decimals`; counts up on reveal), `delta` (%), `deltaLabel`, `invertDelta`, `icon` (lucide element), `tone`, `hint`, `variant`, `loading`.
- **Modal**: `open`, `onClose`, `title`, `description`, `footer`, `size` sm | md | lg, `side` center | end | start. Traps focus, closes on Escape and overlay click, locks scroll, and is a bottom sheet on mobile. **Sheet** = Modal with `side="end"` (full-height side panel from `sm`).
- **Dropdown**: `label`, `items=[{label,onSelect,icon,danger,disabled}|{separator:true}]`, `align`. Full keyboard support.
- **SearchBar**: `value`/`onChange(value)` or uncontrolled, `onSearch(query)`, `showSubmit`.
- **Breadcrumbs**: `items=[{label,to}]`; the last item is the current page (`aria-current`).
- **Pagination**: `page`, `totalPages`, `onPageChange`. Numbers from `sm` up, "Page X sur Y" on mobile.
- **LoadingSpinner**: `size`; announced via `label` (pass `null` when the parent is already busy).
- **Skeleton**: `variant` text | circle | rect, `lines`, soft shimmer; **SkeletonCard** for card grids. Mark the loading region `aria-busy="true"`.
- **EmptyState**: `icon`, `title`, `description`, `action`, `tone` neutral | primary | danger (error state with a retry action, `role="alert"`), `size` md | lg.
- **Toast**: `const toast = useToast(); toast.success(title, { description, duration })`, plus `.warning`, `.danger`, `.info`. Glass surface, icon in a tinted circle.

Category pieces (src/components/category): **CategoryCard** (no photo: family-tinted lucide icon, name, `shortDescription` clamped to 2 lines, offer count; one stretched link; `variant` default | compact, `headingAs`, `showDescription`, `lift`) + **CategoryCardSkeleton**, **FamilyHeader**, **FamilyNav** (sticky family chips with scroll-spy). Families come from `CATEGORY_GROUPS` and each category's `groupe` in `data/categories.js`; use `categoryFamilies` from `data/selectors.js` (or `useCategoryFamilies()` for loading/error states).

Layout pieces (src/components/layout): **Navbar** (frosted on scroll; the old navy utility bar is folded in: "Vendre sur SoukPro" from `xl`, reassurance lines in the mobile menu and footer), **Footer** (reassurance strip, brand + social links, three link columns, legal line). The signed-in areas share one shell, `layouts/DashboardLayout.jsx` (shadcn Sidebar from `components/shadcn/sidebar`, `components/dashboard/DashboardTopbar` with breadcrumb, `NotificationsMenu` and `AccountMenu`), configured by an `area` object: `adminArea` in `data/adminNavigation.js` (wrapped by `layouts/AdminLayout.jsx`, which adds the sidebar badges) and `supplierArea` in `data/supplierNavigation.js` (`layouts/SupplierLayout.jsx`). Unbuilt or unknown pages of an area: `pages/dashboard/AreaComingSoonPage`.
- **Icons**: see `src/components/ui/icons.jsx` (search, close, chevrons, status, cart, bell, menu, map pin, verified badge, truck, package, etc.). Add new ones there, same 24×24 stroke style. `lucide-react` is also installed (used by the auth screens); prefer it for new icons rather than drawing more by hand.

Default UI copy (aria labels, "Précédent", "Fermer"…) is French, matching `<html lang="fr">`.

## Admin building blocks (src/components/admin)

Import from `'components/admin'`; built on shadcn/ui primitives in `src/components/shadcn/` (read its README before adding one).

- **AdminPageHeader**: `breadcrumbs`, `title`, `description`, `actions`, `children` (tabs, filters). Fades in once.
- **AdminStatCard**: `label`, `value`, `format` number | money, `icon` (lucide component), `tone`, `trend` (%), `trendLabel`, `invertTrend`, `to` (whole card links), `loading`. Wraps StatCard (count-up).
- **DataTable** (TanStack v8): `columns` (TanStack defs, `meta: { align, hideBelow, className }`), `data`, `caption`, `getSearchText(row)` (accent-insensitive search), `filters=[{columnId,label,options}]`, `rowActions(row)=[{label,icon,onSelect,variant:'destructive',disabled,separatorBefore}]`, `getRowLabel`, `onRowClick`, `loading`, `error`+`onRetry`, `emptyState`, `initialSorting`, `pageSize`, `toolbar`. Numbers sort largest first on the first click.
- **ConfirmDialog**: `open`, `onOpenChange`, `title`, `description`, `confirmLabel` (name the action), `tone` danger | primary, `onConfirm` (async: spinner, closes on success, stays open on failure), `children` + `confirmDisabled` for a required reason.
- **ChartCard**: `title`, `description`, `actions`, `loading`, `error`+`onRetry`, `empty`, `table={caption,columns,rows}` (a "Voir les données" toggle shows the values as a table), `height`.
- **MoneyText**: `value`, `rounded` (MAD through utils/format).
- **Charts** (`components/admin/charts.jsx`): `MonthlyBarChart` (`data=[{label, orders|revenue}]`, `dataKey`, `money`), `RegistrationsChart`, `OrdersByStatusChart` (`byStatus`, folded into the business groups: en attente, en cours, livrées, refusées ou annulées). Put each in a ChartCard.
- **PendingRequestsCard**, **SupplierDecisionDialog** (approve, or reject with a required reason of 10+ characters), **ActivityFeed**, and, in `components/dashboard/`, **NotificationsMenu**, **AccountMenu**, **DashboardTopbar** (shared by every area).
- **StatusBadge** `kind`: order (default) | supplier | user, maps in `data/orderStatuses.js` and `data/accountStatuses.js`.
- **Charts**: `ChartContainer config={{ key: { label, color: 'rgb(var(--color-chart-1))' } }}`, series use `var(--color-key)`; spread `useChartAnimation()` on series (draw-in, off with reduced motion). Series colors `chart-1…5` in that fixed order (validated for colour-blind separation; chart-2 amber is under 3:1 on white, so always tooltip + legend or labels + the data table). One series: no legend. Bars: 4px rounded tops; lines 2px.

## Rules

- Compose from the kit before writing new markup; extend a component with a new variant rather than restyling it with `className`.
- Every interactive element gets `.focus-ring` (the kit already does).
- Text contrast ≥ 4.5:1: body text uses `content` or `content-secondary`. `content-muted` is for metadata only.
- New components go in `src/components/ui/`, are exported from `index.js`, get a test next to them and an example in the preview.
