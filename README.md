# TechZone

Jordanian electronics storefront. Phase 1 is a Vite app with the original visual design, an empty catalog, and a cart interface. Prices are Jordanian dinar (JOD). No payment is taken on the site.

The catalog is empty on purpose. Product names, specifications, prices, ratings, and reviews are not included until each item can be copied from a public source that shows a JOD price.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```

`index.html` stays in the repository root. Vite bundles `src/main.js` and `src/styles.css`.

## Project layout

- `index.html` — page structure
- `src/styles.css` — visual design from the original page
- `src/main.js` — wires search, filters, catalog, and cart
- `src/lib/money.js` — formats integer fils as JOD (1 dinar = 1,000 fils)
- `src/lib/cart.js` — in-memory cart (persistence comes later)
- `src/lib/supabase.js` — returns no products yet; no credentials
- `src/pages/catalog.js` — renders products or the empty state
- `src/pages/cart.js` — cart drawer

## Product images

The original PNG files remain in the repository root. They are not used by the page. They are generic renders, not photos of cited products, and they are not embedded in `index.html`.

When a real product is added later, set `image` to a normal URL path such as `/images/model.jpg`. Data URIs are ignored.

## Environment

Copy `.env.example` to `.env` only when Supabase is connected. Leave the values empty for Phase 1. Do not put a service-role key in the frontend.

## Deployment

GitHub and Vercel are not configured in this phase beyond the Vite build. On Vercel, use the Vite preset: build command `npm run build`, output directory `dist`.

The previous single-file page is still in git history (`3f8d6f5`). This phase does not commit or push.
