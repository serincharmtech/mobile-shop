# Gaighat Mobile House (placeholder name)

A mobile-first, classic-and-premium **mobile phone shop** for **Gaighat, Udayapur, Nepal**. It sells new, used and refurbished phones, tablets and accessories, and buys old phones (for cash or as a trade-in). README.md covers setup and deployment, so read it too.

It was built on 2026-12-23 from the sibling clothing shop `../pahiran` (Serin Charm) and shares its structure. Try-at-home, size charts and the virtual shop were removed. Phone features were added.

## The business
- Sells locally. It delivers to Gaighat now; Triyuga, Katari and Beltar are seeded as *coming soon*. Delivery is same-day, and the customer **checks the phone before paying**.
- Customers come from Facebook, TikTok and Instagram, almost always on a phone and often on slow mobile data.
- Payment is cash on delivery, or an eSewa/Khalti QR shown at the door. **There is no payment gateway, and none should be added.**
- Customers order by WhatsApp or Viber (floating button bottom-right on every page), or through the checkout form.
- The site is in English, with optional Nepali text next to it.

## Stack
Next.js 16 (App Router), React 19, TypeScript · Tailwind 3 · Drizzle ORM + Neon HTTP driver · zod, zustand (cart), jose JWT (admin cookie) · Cloudinary · Cloudflare Workers via `@opennextjs/cloudflare`.

## Rules to keep
- **Money is stored in paisa** (NPR × 100). Use `formatPrice`, `toPaisa` and `fromPaisa` from `src/lib/utils.ts`.
  - `product_variants.price` (nullable) is a storage option's own price and overrides `products.price`.
  - Orders take `unitPrice` from the variant. Cards show "From" the lowest price in stock.
- **The variant `size` column holds the storage option** (e.g. `8/256GB`). It kept its name so the cart, orders and admin match Serin Charm.
- **Keep JavaScript minimal.**
  - Pages are server components. Client components are only `header-nav` (active menu item), `product-gallery` (swipe, thumbnails, hover/tap zoom), `hero-carousel` (home hero: featured phones crossfade every 5s with a slow zoom), `filter-drawer` (mobile filters) and `sort-select`, `product-buy`, the cart and checkout, the pop-up and the admin editors.
  - There is no 3D view any more (removed at the owner's request, along with three.js and `products.model_url`).
  - `/sell` is a plain form posting to a server action.
- **Product visuals.**
  - Use plain `<img>` with the `cld()`/`cldSrcSet()` helpers, not next/image.
  - With no photo, `PhoneArt` (SVG) draws the product from `products.look` (`PhoneLook`: kind, camera, screen, ratio; always read it through `normalizeLook()` in `src/lib/phone.ts`) and the first colour's hex.
- **Design: simple, clean, premium** (the owner's request). Avoid clutter: one label per card, no boxes around everything, quiet secondary text, generous spacing. Don't bring back filter-chip walls, double contact bars or loud coloured buttons.
- **Categories.** `products.categoryId` is the main category; `products.extraCategoryIds` (jsonb array) lists more it also shows in. Shop filters, brand lists and admin counts use both (`inCategory()` in `catalog.ts`). `categories.showOnHome` picks the home-page tiles; `categories.showInMenu` picks the header menu (the owner wants a short menu for now: iPhone, Samsung, Xiaomi & Redmi). Every active category stays in the shop's filter column. `products.isFeatured` puts a product first in Featured order and in the home hero.
- Client components must not import anything that pulls in the database. Client-safe labels live in `order-labels.ts`, `sell-labels.ts` and `phone.ts`.
- **Stock and status changes.**
  - Stock changes are conditional SQL updates (`WHERE stock >= qty`, `GREATEST(stock + delta, 0)`).
  - Order status changes follow the `ALLOWED_FROM` map in `src/lib/orders.ts`.
- **Next.js rules.**
  - Page files may only export Next's own fields; put shared constants in `src/lib`.
  - Data pages use `export const dynamic = 'force-dynamic'`. The DB client is a lazy Proxy.
- Read client-only state with `useHydrated()`. Don't call setState synchronously inside effects (lint rule).
- ESLint uses the native flat config from eslint-config-next 16. Don't switch to FlatCompat.
- **Order source tracking.**
  - An inline script in `src/app/layout.tsx` sets `localStorage.ph_src`.
  - The sell form copies it into a hidden field.
  - Shared links should carry `?src=fb|tt|ig`.

## Checks before committing
```
npx tsc --noEmit && npx eslint . && npx next build
```

## Local development (2026-12-23)
- Dev server: `npm run dev` on **port 3010** (Serin Charm uses 3008).
- **Database.** Local Postgres database `gaighat_mobile`, role `gaighat`, password in the gitignored `.env`.
  - It runs behind the Docker container `gaighat-mobile-neon-proxy` on **port 4445**; `LOCAL_NEON_PROXY_PORT=4445` is in `.env`.
  - The container was started with `--rm`, so after a reboot it must be started again (README → "Run without Neon").
- `drizzle-kit migrate` can't reach local Postgres (it picks Neon's WebSocket driver), so apply `drizzle/*.sql` with psql locally. Use `npm run db:migrate` against Neon.
- **Demo catalog.** The demo is seeded: 23 `demo-` products. 22 have real photos of that exact model from Wikimedia Commons (CC BY / CC BY-SA / CC0), stored in `public/demo/` as `-480.webp` and `-960.webp` (`cld()` picks the size). Credits are in `src/lib/demo-photos.ts`, and the product page shows them with links, as the licences require. Some demo models were chosen because a licensed photo of them exists. Redmi Buds 5 has no photo, so it is drawn. Prices are approximate. Before launch, run `npm run db:demo:remove` and delete `public/demo/`. Do not hotlink Wikimedia, because it rate-limits.
  - `npm run db:demo:remove` deletes them. The admin dashboard shows a red warning while they exist.

## Status
- **Done and tested locally (2026-12-23).**
  - Typecheck, lint and build pass.
  - Tested in a 390px mobile browser and on desktop: every shop page, hover and tap zoom, the active menu item, the filters, and admin filters, bulk actions and Copy.
  - Full order with a storage-priced option and trade-in, sell request → admin offer → WhatsApp link, product re-save keeping storage prices, and order confirm.
  - Test data was deleted afterwards.
- **Placeholders to replace before launch.**
  - The shop name ("Gaighat Mobile House").
  - Contact numbers (`9800000000`).
  - The delivery fees.
  - The demo products.
- **Live:** https://gaighat-mobile.serincharm.workers.dev on the Serin Charm Cloudflare account (serincharmtech). Database: Neon project `gaighat-mobile` (billowing-sky-17388822, Singapore). Cloudinary preset not set up yet.
