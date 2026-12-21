---
name: ui-ux-design
description: UX and layout guidance for SoukPro — page structure, marketplace patterns (product listing, product page, cart, checkout), responsiveness and accessibility. Use when designing a new screen or flow, or reviewing one for usability.
---

> Paths are relative to `frontend/` (the React app); the Spring Boot API lives in `backend/`.

# UI/UX design for SoukPro

Pair this with `soukpro-design-system` for the visual tokens.

## Principles

1. **Product first**: images and prices are the content; chrome stays quiet.
2. **Trust signals visible**: seller name, ratings, delivery estimate and return policy near the buy button.
3. **One primary action per view**: a single `primary` button; everything else secondary, outline or ghost.
4. **Mobile first**: design 360px wide first, then tablet (`md`) and desktop (`lg`). B2B buyers also work on desktop: dense tables and the navy sidebar appear from `lg`.

## Page patterns

- **Home**: hero with one message + CTA → featured categories → featured products → value props (delivery, payment, artisans) → footer.
- **Listing**: filters (sidebar on `lg`, bottom sheet on mobile), sort dropdown, result count, grid `grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6`.
- **Product card**: 4:5 image, title (2 lines max, `line-clamp-2`), price, optional badge, rating. Whole card is the link.
- **Product page**: gallery left / info right on `lg`, stacked on mobile; sticky "Add to cart" bar on mobile.
- **Cart/checkout**: show total and delivery cost before the user commits; few fields; guest checkout.

## States

Every data view designs for: loading (skeletons matching final layout), empty (helpful text + action), error (what happened + retry).

## Accessibility (required)

- Semantic elements: `button` for actions, `a` for navigation, one `h1` per page, ordered headings.
- Visible focus (`focus-visible:ring-2`) on every interactive element.
- Touch targets ≥ 44×44px.
- Images have meaningful `alt` (empty `alt=""` for decorative).
- Contrast ≥ 4.5:1 for text, 3:1 for large text and icons.
- Form fields have `<label>`s; errors are tied with `aria-describedby`.
- Respect `prefers-reduced-motion` (see `scroll-animations`).

## Internationalization readiness

French and Arabic are likely. Use logical properties (`ms-`, `pe-`, `text-start`), leave room for ~30% longer strings, and never bake text into images.
