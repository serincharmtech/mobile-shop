/**
 * Seeds settings, categories and delivery zones. Add products from /admin
 * (or preview with `npm run db:seed:demo`). Safe to re-run.
 *   npm run db:seed
 */
import 'dotenv/config';
import { db } from './index';
import { categories, deliveryZones, settings } from './schema';

async function main() {
  await db.insert(settings).values({ id: 1, data: {} }).onConflictDoNothing();

  await db
    .insert(categories)
    .values([
      { name: 'iPhone', nameNe: 'आईफोन', slug: 'iphone', sortOrder: 0 },
      { name: 'Samsung', nameNe: 'सामसुङ', slug: 'samsung', sortOrder: 1 },
      { name: 'Xiaomi & Redmi', nameNe: 'शाओमी / रेडमी', slug: 'xiaomi-redmi', sortOrder: 2 },
      { name: 'Vivo & Oppo', nameNe: 'भिभो / ओप्पो', slug: 'vivo-oppo', sortOrder: 3, showInMenu: false },
      { name: 'Realme & OnePlus', nameNe: 'रियलमी / वनप्लस', slug: 'realme-oneplus', sortOrder: 4, showInMenu: false },
      { name: 'Budget phones', nameNe: 'सस्तो फोन', slug: 'budget', sortOrder: 5, showInMenu: false },
      { name: 'Tablets', nameNe: 'ट्याबलेट', slug: 'tablets', sortOrder: 6, showInMenu: false },
      { name: 'Accessories', nameNe: 'एसेसरिज', slug: 'accessories', sortOrder: 7, showInMenu: false },
    ])
    .onConflictDoNothing();

  const existingZones = await db.select().from(deliveryZones);
  if (existingZones.length === 0) {
    await db.insert(deliveryZones).values([
      { name: 'Gaighat', nameNe: 'गाईघाट', fee: 0, eta: 'Same day', status: 'active', sortOrder: 0 },
      { name: 'Triyuga (outside bazaar)', nameNe: 'त्रियुगा', fee: 10000, eta: 'Same day', status: 'coming_soon', sortOrder: 1 },
      { name: 'Katari', nameNe: 'कटारी', fee: 15000, eta: 'Next day', status: 'coming_soon', sortOrder: 2 },
      { name: 'Beltar', nameNe: 'बेल्टार', fee: 15000, eta: 'Next day', status: 'coming_soon', sortOrder: 3 },
    ]);
  }

  console.log('✓ Seed complete');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
