# Gaighat Mobile House — mobile phone shop, Gaighat

A mobile-first, simple and premium phone shop for Gaighat, Udayapur. It sells new phones, used and refurbished phones, tablets and accessories. It also buys old phones, either for cash or as a trade-in. Customers browse on their phones (mostly from Facebook, TikTok and Instagram), order on the site or on WhatsApp/Viber, get same-day delivery, and check the phone before they pay.

The shop name is a placeholder: change it in **Admin → Settings** and in `NEXT_PUBLIC_APP_NAME`.

Same stack as the sibling project `../pahiran` (Serin Charm), from which it was built: **Next.js 16 · React 19 · Tailwind 3 · Drizzle + Neon Postgres · jose (admin auth) · Cloudinary images · zustand (cart) · Cloudflare Workers via OpenNext.**

## Features

**Shop**
- Clean, uncluttered design with generous spacing and one label per product card.
- **Short top menu:** All phones, **Secondhand** (highlighted in gold), the categories ticked *In top menu* (Admin → Categories), and Sell your phone. The page you're on is underlined.
- **Secondhand phones are highlighted:** a gold item in the menu, a gold band right after the hero on the home page, and a gold option in the filters.
- Home page: a dark hero with the phone marked **Featured**, Secondhand phones, a photo tile per category, New Arrivals and a *Sell your phone* banner.
- `/shop`: filters on the left (condition, every category, brand, price) that stay on screen while you scroll; on phones, a floating **Filters** button on the left slides them in. A Sort menu sits above the grid. Brands only list what's in the current category.
- **Product page:**
  - **Photo zoom:** with a mouse, the photo zooms where you hover and follows the pointer. On a phone, tap to zoom where you tapped, drag to look around, tap again to zoom out. A sharper copy loads the first time you zoom. Swipe between photos on phones; thumbnails on desktop.
  - One quiet line for condition, grade, battery health and warranty, then the full spec sheet.
  - For used phones, a condition report.
- **Storage options with their own prices.** For example, 8/128GB costs Rs 52,999 and 8/256GB costs Rs 57,999. Cards show "From" the lowest price.
- **Drawn product pictures.** Until real photos are added, every product is drawn in SVG in its own colour and camera layout (about 3 KB, no download).
- **Sell or exchange your old phone (`/sell`):**
  - A one-minute form that works without JavaScript.
  - It asks about brand, model, storage, age, screen, body, whether everything works, battery health, box and bill, the price the seller hopes for, and whether they want to exchange.
  - A thank-you page offers a WhatsApp button for sending photos.
- **Checkout:** cart and checkout on one page, with an *I have a phone to exchange* option. Payment is cash, or an eSewa/Khalti QR at the door.
- Floating WhatsApp button bottom-right on every page. WhatsApp and Viber order buttons with a pre-filled message.
- Bilingual English/Nepali labels.
- Remembers whether the visitor came from Facebook, TikTok, Instagram or Google.

**Admin** (`/admin`, works on a phone)
- **Dashboard:** sales, new orders, low stock, and a banner for new sell requests.
- **Sell requests:** each one shows the phone's checklist and the seller's details.
  - Set an offer price and a status (New → Contacted → Offer sent → Bought / Not bought).
  - *Send offer* opens WhatsApp with the price already written in.
- **Products:**
  - **List:** search, filter by category (with counts) and by status (in shop, hidden, featured, used, low stock, sold out).
  - **Bulk actions:** tick products, then show/hide, mark featured, move to a category, add to or take out of a category, or delete.
  - **Copy** button: makes a hidden copy (stock 0), handy for another used unit of the same model.
  - **Edit:** a main category plus **Also show in** other categories (e.g. a Samsung A15 in both Samsung and Budget phones), **Featured**, brand, condition, grade, battery, warranty, in-box contents, specs (one `Name | Value` per line), photos, and how the product is drawn until it has photos.
  - A storage × colour stock grid with a price per storage option.
- **Orders:** confirm, deliver, cancel or return; trade-in orders are marked. Manual orders for WhatsApp and walk-in sales.
- **Categories:** order, Nepali name, shown in shop, *in top menu*, *tile on home page*, and a product count linking to that category's products.
- Plus customers, the sales report, the home-page editor, the pop-up, delivery areas and settings (warranty, return and sell policies).

**Speed on slow mobile data**
- Server-rendered pages. JavaScript runs only for the menu highlight, the photo gallery, the filter menus, the buy panel, the cart and checkout, the pop-up and the admin editors.
- Body text uses the phone's own font. Only headings load Cormorant Garamond.

## Setup

```bash
npm install
cp .env.example .env        # DATABASE_URL, ADMIN_PASSWORD, JWT_SECRET
npm run db:migrate          # creates tables
npm run db:seed             # settings, phone categories, delivery areas
npm run db:seed:demo        # optional: 23 sample products (see below)
npm run dev                 # http://localhost:3010  ·  admin: /admin
```

Then go to **/admin/settings** and enter your real phone, WhatsApp and Viber numbers (they are `9800000000` placeholders), the Google Maps link, and your eSewa/Khalti QR images. The dashboard warns until you do.

### Demo catalog (design preview only)
```bash
npm run db:seed:demo     # 23 sample phones, tablets and accessories (slugs start with demo-),
                         # with credited Wikimedia Commons photos from public/demo/
npm run db:demo:remove   # delete them all, before sharing the shop link anywhere
```
The demo prices, stock and specs are approximate sample values, not real stock. Remove them before posting the link. The admin dashboard shows a red warning while any are live.

### Run without Neon (local Postgres)
Production uses Neon's HTTP driver. Locally, put Neon's HTTP proxy in front of Postgres. The role in `DATABASE_URL` needs a password:
```bash
docker run -d --rm --name gaighat-mobile-neon-proxy -p 4445:4444 \
  -e PG_CONNECTION_STRING=postgres://USER:PASS@host.docker.internal:5432/gaighat_mobile \
  ghcr.io/timowilhelm/local-neon-http-proxy:main
# .env
DATABASE_URL=postgres://ROLE:PASS@db.localtest.me:5432/gaighat_mobile
LOCAL_NEON_PROXY_PORT=4445     # 4444 is used by the Serin Charm proxy
```
`drizzle-kit migrate` tries Neon's WebSocket driver against local Postgres. Locally, apply the SQL with psql instead:
`sed 's/--> statement-breakpoint//' drizzle/0000_init.sql | psql -h 127.0.0.1 -U ROLE -d gaighat_mobile`

### Cloudinary (photo uploads)
1. Create a free account at cloudinary.com.
2. Go to *Settings → Upload → Add upload preset* and set **Signing mode: Unsigned**.
3. Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`.

Take product photos in daylight against a plain wall, 4:5 portrait. Cards fill the frame with the photo (cropped to 4:5); the product page shows the whole photo. Upload them at least 1600 px tall so zoom stays sharp.

## Deploy (Cloudflare Workers)

```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put JWT_SECRET
npx wrangler secret put ADMIN_PASSWORD
npm run cf:deploy
```
Set `NEXT_PUBLIC_APP_URL` and the Cloudinary values in `wrangler.jsonc → vars`. `NEXT_PUBLIC_*` values are baked in at build time.

`npm run cf:deploy` (`scripts/cf-deploy.sh`) deploys **the last commit**, built in a clean copy of the repo. OpenNext copies `.env` into the uploaded worker, so never build straight from the working folder.

## Tracking where orders come from
Add `?src=fb`, `?src=tt` or `?src=ig` to links you post (for example `https://your-domain/?src=tt` in the TikTok bio). Orders and sell requests are tagged with the source.

## Money and stock rules
- Prices are stored in paisa (Rs × 100). A storage option's own price (`product_variants.price`) overrides the product price.
- Stock is **reserved when an order is placed**. It goes back automatically when an order is cancelled or returned, or when you record a partial return.
