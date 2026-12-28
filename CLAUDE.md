# SoukPro

SoukPro is a professional B2B marketplace (Morocco). UI language: French.

## Repository layout

| Folder      | Holds |
|-------------|-------|
| `frontend/` | The React web app (everything below, unless it says backend). **Frontend paths in this file and in the skills (`src/…`, `public/…`, `package.json`) are relative to `frontend/`.** It still runs on its mock data layer until the API exists |
| `backend/`  | The REST API: Spring Boot 4.2 (Java 21, Maven wrapper `./mvnw`), package `ma.soukpro.api`. Skeleton only so far: `GET /api/health`, CORS for `http://localhost:3000` on `/api/**` (`soukpro.cors.allowed-origins` in `application.properties`), tests with MockMvc. It will enforce the same rules as `frontend/src/services/rules.js` and serve the paths the services call (`request({ path })`), under `/api` |
| `.claude/`  | Project skills (frontend) |

The frontend calls the real API when `REACT_APP_API_URL` is set (e.g. `http://localhost:8080/api` in `frontend/.env.local`).

## Stack

- React 19, bootstrapped with Create React App (`react-scripts` 5)
- Tailwind CSS 3 (`tailwind.config.js`, directives in `src/index.css`)
- Motion: a CSS + IntersectionObserver system for reveals, split headings, count-ups, meters, parallax and hover effects (`src/styles/motion.css`, `src/hooks/`, `src/components/motion/`; see the `scroll-animations` skill). Framer Motion 15 is kept only for the AuthLayout panels and auth screens, `AnimatePresence` (enter/exit) and `layoutId`. No smooth-scroll library: native scrolling
- Lucide React (`lucide-react`) for icons, alongside the older hand-drawn set in `components/ui/icons.jsx`
- Admin area: shadcn/ui primitives copied by hand into `src/components/shadcn/` (Radix, lowercase files, see its README; shadcn's `accent` is not mapped, use `muted`), theme aliases in `src/styles/shadcn-theme.css`, `cn` with tailwind-merge in `src/lib/utils.js` (configured for the custom token classes). Admin building blocks in `src/components/admin/` (DataTable on `@tanstack/react-table` v8, charts on Recharts 3 through `components/shadcn/chart`). Chart series colors: `chart-1…5` tokens, fixed order
- Auth is mock-only: `services/authService.js` behind `context/AuthContext`, session in `services/session.js`; roles `admin` | `commercant` | `fournisseur`; demo logins demo@soukpro.ma / Demo2026! and admin@soukpro.ma / Admin2026!; `/admin/*` guarded by `routes/RequireRole.jsx` (login redirect, 403 `pages/ForbiddenPage`). Screens in `components/auth/`, shell in `layouts/AuthLayout.jsx`
- Data layer: every service goes through `request()` in `services/api.js` (mock with 200–500 ms latency and ~3 % failures on reads, or the real API when `REACT_APP_API_URL` is set). The demo database lives in `services/mock/db.js` (localStorage `soukpro.mockDb`, versioned, seeded by `services/mock/seed.js` from `data/`; `resetDemoData()`). Business rules in `services/rules.js` (revenue = DELIVERED only; a product is public only when PUBLISHED by an admin and its supplier is APPROVED), figures in `services/statistics.js`. Admin screens load with `hooks/useServiceQuery` (refetches on any data change); the public site reads `hooks/useCatalogue` (live snapshot of `data/selectors.js` `buildCatalogue`)
- Forms: react-hook-form + zod 4 through `lib/zodResolver.js` (`@hookform/resolvers` is not installed: its versions that support zod 4 conflict with CRA's TypeScript peer)
- Plain JavaScript (`.js` / `.jsx`), no TypeScript
- Imports are absolute from `src/` (`jsconfig.json` → `baseUrl: "src"`): `import { Button } from 'components/Button'`
- Design tokens in `src/styles/tokens.css` (mapped in `tailwind.config.js`), aligned with the Stitch design system: primary #2F3FBF, accent #F2A33A (light amber: navy text on it, never white), surface #FAF7F2, sidebar navy #121A3A; the previous values are kept in a rollback comment at the top of the file. UI kit in `src/components/ui/` (see the `soukpro-design-system` skill)
- Font: Inter, from Google Fonts in `public/index.html`; base body styles live in `src/index.css`
- React Router 7 (`react-router-dom`): routes in `src/routes/AppRoutes.jsx`; unknown public addresses show `NotFoundPage`. Ask before adding other dependencies.
- Jest note: `package.json` maps `react-router/dom` and `@radix-ui/utils/*` subpaths for CRA's old Jest, and `src/setupTests.js` stubs `matchMedia` (reduced motion on), `IntersectionObserver`, `ResizeObserver`, pointer capture, scrolling and `TextEncoder`.

## Commands

Frontend (from `frontend/`):

- `npm start`: dev server on http://localhost:3000
- `npm run build`: production build into `build/`
- `npm test`: Jest + React Testing Library in watch mode (`CI=true npm test` for a single run)

Backend (from `backend/`; Java 21, no global Maven needed):

- `./mvnw spring-boot:run`: API on http://localhost:8080 (`/api/health`)
- `./mvnw test`: tests
- `./mvnw package`: jar into `target/`

## Frontend source layout (`frontend/src/`)

| Folder        | Holds |
|---------------|-------|
| `assets/`     | Images, icons, fonts |
| `components/` | `ui/` = design-system kit, `motion/` = animation building blocks, `layout/` = Navbar/Footer/Logo, `admin/` = admin dashboard blocks, `shadcn/` = adapted shadcn/ui primitives (lowercase files), plus feature folders (`landing/`, `product/`, `supplier/`, `cart/`, `merchant-space/`, `messaging/`), PascalCase |
| `lib/`        | `utils.js`: `cn` with tailwind-merge (shadcn and admin code) |
| `pages/`      | One component per route (`HomePage`, `ProductPage`); admin pages in `pages/admin/` |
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

## Progress (admin dashboard)

- Home page (Step 4): done (see "Progress (home page and public pages)").
- Phase 0 audit and plan: done. Phase 1 theme + shared admin components (`components/admin`, shown in `/design-system`): done.
- Phase 2 data, services, ADMIN auth: done.
- Phase 3 AdminLayout (`layouts/AdminLayout.jsx`, lazy-loaded behind RequireRole) and /admin dashboard home (`pages/admin/AdminDashboardPage.jsx`): done; the old Sidebar, DashboardTopbar, kit DataTable and DashboardPreview were removed. Unknown /admin addresses show `pages/dashboard/AreaComingSoonPage` ("Page introuvable").
- Phase 4 (one page at a time, approval between pages): 1. /admin/utilisateurs done (role tabs, search, status filter, details sheet via `?compte=<id>`, suspend/reactivate, delete after confirmation: orders kept with `deletedMerchant`/`deletedSupplier` names; a supplier account takes its supplier and products). 2. /admin/fournisseurs done (status tabs in `?statut=`, details sheet via `?fournisseur=<id>` also opened by notifications, approve / reject with reason / suspend / reactivate). 3. /admin/categories done (create/edit dialog with react-hook-form + zod, unique name accents/case ignored, delete refused while products use it). 4. /admin/produits done: product moderation (a supplier's new product is PENDING and hidden until an admin publishes it; refusing needs a reason sent to the supplier; the admin never edits product content; it can delete a product after confirmation, orders keep their frozen lines), status tabs `?statut=`, filters from the address (`?fournisseur=`, `?categorie=`), details `?produit=<id>`, sidebar badge. 5. /admin/commandes done (read-only: status-group tabs `?statut=`, period `?periode=`, summary with delivered revenue, filters, details `?commande=<id>` with frozen lines and timeline). 6. /admin/statistiques done (period in `?periode=`: 30j, 3m, 6m by default, 12m, annee; 5 KPIs compared with the previous period of the same length: delivered revenue, orders, average delivered order, buying merchants, refused/cancelled share; revenue and orders per month, status donut, registrations, top suppliers, top categories, orders per city, each with "Voir les données"). 7. /admin/parametres done (profile name/email/phone and password change through `services/accountService.js` for the signed-in account, any role; `AuthContext.updateUser` refreshes the session; demo data reset after confirmation and a simulated-failures toggle, mock mode only). Phase 4 is complete. Next: the home page (Step 4).

## Progress (supplier space, `/espace-fournisseur`)

Same workflow as the admin: one phase or page at a time, approval in between. Demo login: contact@derb-omar-distribution.demo.soukpro.ma / Demo2026! (Derb Omar Distribution).

- Phase 1 shell: done. `layouts/DashboardLayout.jsx` is shared by both areas (config objects `adminArea`, `supplierArea`; `data/dashboardNavigation.js` has `ROLE_AREAS`, used by `homeForRole`, the 403 page and the public navbar). Routes behind `RequireRole role="fournisseur"`; every page shows `AreaComingSoonPage` for now.
- Phase 2 data and services: done. `requireSupplier` (mock/mutations) scopes every call to the signed-in supplier (another supplier's order or product is `not_found`; suspended or rejected → forbidden). `supplierOrderService` (list, get, `updateMyOrderStatus(id, action, { reason })` with `ORDER_ACTIONS` in rules: accept/refuse from PENDING, prepare, ship, deliver, cancel from ACCEPTED or PREPARING; refuse and cancel need a reason; the merchant gets an ORDER_STATUS notification; `countOrdersToHandle` = sidebar badge). `supplierProductService` (only an APPROVED supplier can create or edit; new → PENDING + admin notified; price, minQuantity and stock change at once, any other field (`PRODUCT_REVIEW_FIELDS`) sends a published product back to PENDING; an edited REJECTED product goes back to PENDING; delete keeps orders). `supplierCompanyService` (public page fields, unique name, id/URL unchanged). `statsService.getMySupplierDashboard` / `getMySupplierStatistics` (statistics.js `supplierDashboardData`, `supplierStatisticsData`, `topProducts`, `topMerchants`). Tests: `services/supplierServices.test.js`.
- Decisions: a PENDING supplier can sign in and see its space but cannot propose products until approved.
- Phase 3 dashboard home: done (`pages/supplier-space/SupplierDashboardPage.jsx`: 5 KPIs, "Commandes à traiter" table (new first, then in progress), orders by status, delivered revenue per month, best products, refused-products notice; a PENDING supplier sees `components/supplier-space/PendingApprovalPanel` instead). The seed adds 3 fresh orders for Derb Omar (2 PENDING, 1 ACCEPTED; 83 orders in all, DB_VERSION 3). Links already used by the dashboard: orders `?statut=en-attente|en-cours`, `?commande=<id>`; products `?statut=REJECTED`, `?nouveau=1`.
- Phase 4 (one page at a time, approval between pages): 1. /espace-fournisseur/commandes done (tabs `?statut=` toutes / en-attente "À traiter" / en-cours / livrees / fermees, period `?periode=`, search and city filter, "Prochaine étape" buttons on each row (`components/supplier-space/OrderStatusActions`: compact in rows without cancel; refuse and cancel ask a reason in a dialog), details `?commande=<id>` = `OrderDetailsSheet audience="supplier"` with the merchant's phone and email and the actions in its `footer`; timelines show the reason of a refusal or cancellation, admin included). 2. /espace-fournisseur/produits done (tabs `?statut=` tous / PUBLISHED / PENDING / REJECTED, `?nouveau=1` opens the create form, `?produit=<id>` the edit form; `components/supplier-space/ProductFormDialog` (react-hook-form + zod, status notice with the refusal reason, live warning when an edit will send a published product back to review, automatic price tiers preview, delete) and `PhotoPicker` (the supplier uploads its own photo: `utils/photoUpload.preparePhoto` crops it to an 800 px square JPEG data: URL kept in the demo database (≤ `PHOTO_MAX_LENGTH`), or picks an example from `data/productPhotos.js`; `utils/images.unsplash()` returns uploaded photos as is; `updateDb` throws `storage_full` when localStorage refuses a write); a PENDING supplier cannot add; the product description now shows on the public product page and in the admin product sheet). 3. /espace-fournisseur/messages done (messaging, decided with the user: in-app, kept as a record, no WhatsApp for now). `services/messageService.js` serves both sides (role decides; admins have no access): `db.conversations` (DB_VERSION 4) of type ORDER (one per order, created by the first message, `getOrderConversation` returns an empty one before) or INQUIRY (a merchant's question before buying, `startInquiry`, reused per supplier + product); `lastReadAt` per side, `markConversationRead` (no write when nothing is unread), `countUnreadConversations` = sidebar badge (`badgeLabel: 'non lus'`); each message notifies the other side (one unread MESSAGE notification per conversation, replaced); refusing or cancelling an order adds a system message with the reason; a deleted account's conversations stay with frozen names and are closed. UI in `components/messaging/` (ConversationList, ConversationThread: Entrée sends, Maj + Entrée new line), page with `?conversation=<id>` or `?commande=<orderId>`; "Écrire au commerçant" in the order details and row menu. Demo: 3 conversations for Derb Omar (2 unread). To do with the merchant space: its Messages page and "Contacter le fournisseur" on product and supplier pages. 4. /espace-fournisseur/statistiques done (same layout as the admin's: `?periode=` through `hooks/useStatisticsPeriod` + `components/admin/PeriodSelect` + `data/statisticsPeriods.js`, now shared by both pages; 5 KPIs vs the previous period, revenue and orders per month, status donut, best products, best clients (`topMerchants`), orders per city). 5. /espace-fournisseur/entreprise done (form for name, year founded, logo color, presentation, city (region derived from `CITY_REGIONS` in `data/auth.js`, which now also feeds the registration city list), phone, address (not public), response time (`data/supplierProfile.js`); status card with the public page link once approved; live preview of the public `SupplierCard` (inert); a PENDING supplier can fill it in while waiting). 6. /espace-fournisseur/parametres done (profile and password through the shared `SettingsSections`, a link to Mon entreprise; no demo tools, those stay in the admin). The supplier space is complete. Next: the merchant space (with its side of the messaging and "Contacter le fournisseur"), then the home page (Step 4).
- Known flaky test: `layouts/AuthLayout.test.jsx` "transitions between screens" can time out when the whole suite runs under load; it passes alone.

## Progress (merchant space, `/espace-commercant`)

Same workflow: one phase or page at a time, approval in between. Demo login: demo@soukpro.ma / Demo2026! (Yassine Alaoui, Épicerie Al Baraka, u-m-01). Plan approved: 1. data and services, 2. cart page and checkout on the public site, 3. shell, 4. pages (dashboard, Mes commandes, Messages + "Contacter le fournisseur", Paramètres), then the home page (Step 4).

- Decisions: no online payment (`data/payment.js`: ON_DELIVERY, TRANSFER); one order per supplier at checkout; the merchant cancels on its own only while PENDING (reason optional), afterwards it writes to the supplier.
- Phase 1 data and services: done. `context/CartContext` is saved in localStorage (`soukpro.cart`, `{ productId: quantity }`, visitors included; addItem, addItems, setQuantity, removeItem, removeItems, clear; follows other tabs). Rules: `cartLineIssue` (public, in stock, whole quantity from the minimum, ≤ `CART_MAX_QUANTITY`), `cleanDelivery`, `checkPaymentMethod`, `cleanOrderNote` (≤ 500), `canMerchantCancel`. `requireMerchant` and `nextOrderId` in mock/mutations. `checkoutService`: `previewCart(items)` (open to visitors: groups by supplier, current tier prices, `issue` per line, `missing` products, `orderCount`, `issueCount`), `placeOrder({ items, delivery, payment, note, saveDelivery })` (refuses with `cart_changed` when any line has an issue; NEW_ORDER notification to each supplier). `merchantOrderService`: list, get (supplier contact, `canCancel`), `cancelMyOrder` (supplier notified, system message in the order conversation, `cancelledBy: 'merchant'`), `getReorderItems` (items still on sale, at least the current minimum, and `skipped`), `countMyOpenOrders`. `accountService.updateMyDelivery`. `statsService.getMyMerchantDashboard` (statistics `merchantDashboardData`: spent = delivered, 30-day trend, pending, in progress, suppliers, spending per month, top suppliers). Seed (DB_VERSION 5): merchants have `delivery`, orders have `delivery`, `payment`, `note`. Tests: `services/merchantServices.test.js`, `context/CartContext.test.jsx`.
- Phase 2 cart and checkout: done. `/panier` (`pages/CartPage.jsx`, open to visitors: lines grouped by supplier through `hooks/useCartPreview` (previewCart, refetches on cart change), `components/cart/CartSupplierGroup` (stepper from the minimum, live tier price, issue per line, remove), removed products notice, summary: visitor → sign in with `state.from` = checkout, other roles → notice). `/panier/commande` (`CheckoutPage`, behind `RequireRole role="commercant"`: delivery prefilled from the account, save checkbox, payment cards, note, review per supplier; `cart_changed` → back to the cart) and `/panier/commande-envoyee` (`OrderPlacedPage`, orders from the navigation state). Tests: `pages/CartPage.test.jsx`.
- Phase 3 shell: done. `data/merchantNavigation.js` (`MERCHANT_ROUTES`, `merchantArea`; Catalogue and Mon panier in the sidebar), `ROLE_AREAS.commercant` (a merchant now lands on `/espace-commercant` after sign-in), `layouts/MerchantLayout.jsx` (badges: open orders, unread conversations, cart lines).
- Phase 4 pages: done. Dashboard (`pages/merchant-space/MerchantDashboardPage.jsx`: 5 KPIs, orders on their way, delivered purchases per month, top suppliers). Mes commandes (tabs `?statut=`, `?periode=`, search, supplier filter, details `?commande=<id>` = `OrderDetailsSheet audience="merchant"` with `components/merchant-space/MerchantOrderActions`: cancel while PENDING with an optional reason, "Commander à nouveau" (`useReorder`), "Écrire au fournisseur"). `OrderDetailsSheet` now shows the delivery address, payment and note to every audience. Messages (same page as the supplier's, `side="merchant"`) and `components/messaging/ContactSupplierButton` on the product and supplier pages (startInquiry; visitors sign in first; hidden for admins and suppliers). Paramètres (profile, `components/merchant-space/DeliveryForm`, password). Tests: `pages/merchant-space/MerchantSpace.test.jsx`. The merchant space is complete.

## Progress (home page and public pages)

- Home page (Step 4): done. The landing page was already live on the catalogue; it now adapts to the signed-in user: `components/landing/WelcomeBackBanner` under the hero (merchant: open orders and cart; supplier: new orders to handle or pending approval; admin: link), hero buttons lead to the user's space, the sign-up CTAs are for visitors only. The public navbar bell is the real `NotificationsMenu` of the user's area (hidden for visitors).
- Public pages: done. `pages/InfoPage.jsx` renders `data/infoPages.js` (livraison, retours, mentions-legales, confidentialite, cgu, cookies; `COMPANY` identifiers marked « À compléter » to fill in, legal texts to have reviewed by a lawyer), `pages/HelpPage.jsx` (`data/helpTopics.js`, search with accents ignored, native details), `pages/ContactPage.jsx` (`services/contactService.js` → `db.contactMessages`, reference returned; `data/contact.js`). "Promotions" removed (no such concept in the data); unknown public addresses show `pages/NotFoundPage` (ComingSoonPage removed). Tests: `pages/InfoPages.test.jsx`.
- The frontend is feature-complete on the mock data layer. Next: the backend API.

## Progress (general catalogue and orange theme)

- The food catalogue was replaced by seven sectors (`data/categories.js`, four families): vetements-mode, electronique-informatique, telephonie-accessoires, maison-deco, beaute-soins, accessoires-divers, fournitures-professionnelles. The frontend mock data and the backend `DataSeeder` hold the same 49 products and 12 suppliers: change both together. Demo logins are unchanged. `DB_VERSION` 6.
- The backend uses the database `soukpro_b2b` (port 8081), created and seeded on first start; the former `soukpro` database is left untouched.
- The public site and the sign-in screens are coral orange (`.theme-public` in `styles/tokens.css`, set by MainLayout and AuthLayout); the admin, supplier and merchant spaces keep the blue.
