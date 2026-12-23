/**
 * Demo catalog (sample phones with credited Wikimedia Commons photos served
 * from public/demo/), for previewing the design.
 *   npm run db:seed:demo     add the demo products (skips ones already there)
 *   npm run db:demo:remove   delete every product whose slug starts with "demo-"
 *
 * ⚠ Remove them (and delete public/demo/) before sharing the shop link on social media. Prices, stock
 *   and specs are sample values, not the shop's real stock.
 *
 * Run `npm run db:seed` first: it creates the categories these go into.
 */
import 'dotenv/config';
import { count, inArray, like } from 'drizzle-orm';
import { db } from './index';
import { categories, orderItems, products, productVariants } from './schema';
import { DEMO_PRODUCTS, DEMO_SLUG_PREFIX } from '../demo-catalog';
import { toPaisa } from '../utils';

const DEMO_LIKE = `${DEMO_SLUG_PREFIX}%`;

async function seed() {
  const cats = await db.select({ id: categories.id, slug: categories.slug }).from(categories);
  const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
  const missing = [...new Set(DEMO_PRODUCTS.flatMap((p) => [p.category, ...(p.also ?? [])]))].filter((s) => !catId[s]);
  if (missing.length) {
    throw new Error(`Missing categories: ${missing.join(', ')}. Run \`npm run db:seed\` first.`);
  }

  const existing = new Set(
    (await db.select({ slug: products.slug }).from(products).where(like(products.slug, DEMO_LIKE))).map((r) => r.slug)
  );

  let added = 0;
  for (const [i, p] of DEMO_PRODUCTS.entries()) {
    if (existing.has(p.slug)) continue;
    const createdAt = new Date(Date.now() - p.daysAgo * 86_400_000);
    const [row] = await db
      .insert(products)
      .values({
        name: p.name,
        nameNe: p.nameNe,
        slug: p.slug,
        description: p.description,
        brand: p.brand,
        categoryId: catId[p.category],
        extraCategoryIds: (p.also ?? []).map((c) => catId[c]).filter(Boolean),
        isFeatured: p.featured ?? false,
        condition: p.condition,
        grade: p.grade ?? null,
        batteryHealth: p.batteryHealth ?? null,
        warranty: p.warranty ?? null,
        inBox: p.inBox ?? null,
        specs: p.specList,
        look: p.look,
        price: toPaisa(p.price),
        compareAtPrice: p.compareAtPrice ? toPaisa(p.compareAtPrice) : null,
        images: p.photos.map((ph) => ph.src),
        sortOrder: 100 + i, // after the owner's own products
        createdAt,
        updatedAt: createdAt,
      })
      .onConflictDoNothing()
      .returning({ id: products.id });
    if (!row) continue; // inserted concurrently
    await db.insert(productVariants).values(
      p.variants.map(([size, color, colorHex, stock, price], sortOrder) => ({
        productId: row.id,
        size,
        color,
        colorHex,
        price: price == null ? null : toPaisa(price),
        stock,
        sortOrder,
      }))
    );
    added++;
  }

  console.log(`✓ Added ${added} demo products (${existing.size} were already there).`);
  console.log('  Remove them before sharing the shop link:  npm run db:demo:remove  (then delete public/demo/)');
}

async function remove() {
  const demo = await db.select({ id: products.id }).from(products).where(like(products.slug, DEMO_LIKE));
  if (demo.length === 0) {
    console.log('No demo products found.');
    return;
  }
  const ids = demo.map((d) => d.id);
  // Orders keep their snapshot (name, storage, colour, price), so they still
  // read correctly; only the link back to the product is cleared.
  const [{ n: lines }] = await db.select({ n: count() }).from(orderItems).where(inArray(orderItems.productId, ids));

  // Variants go with their product (ON DELETE CASCADE).
  const gone = await db.delete(products).where(inArray(products.id, ids)).returning({ slug: products.slug });
  console.log(`✓ Removed ${gone.length} demo products.`);
  if (lines > 0) {
    console.log(`  ${lines} order line(s) referenced them (test orders?). Cancel or ignore those orders in /admin/orders.`);
  }
}

(process.argv.includes('--remove') ? remove() : seed()).catch((e) => {
  console.error(e);
  process.exit(1);
});
