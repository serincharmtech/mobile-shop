import { and, asc, desc, eq, gte, lte, ne, or, sql, type SQL } from 'drizzle-orm';
import { db } from '@/lib/db';
import { categories, deliveryZones, products, productVariants } from '@/lib/db/schema';
import type { Condition, PhoneLook, Variant } from '@/lib/db/schema';

export interface CardProduct {
  id: string;
  slug: string;
  name: string;
  nameNe: string | null;
  brand: string;
  condition: Condition;
  grade: string | null;
  batteryHealth: number | null;
  /** Lowest price among options in stock (see `priceFrom`). */
  price: number;
  /** True when options have different prices, so the card says "From". */
  priceFrom: boolean;
  compareAtPrice: number | null;
  image: string | null;
  look: PhoneLook | null;
  isNew: boolean;
  soldOut: boolean;
  fewLeft: boolean;
  colors: { name: string; hex: string | null }[];
  /** Storage options in stock, e.g. ["8/128GB", "8/256GB"]. */
  sizes: string[];
}

export function isNewProduct(p: { createdAt: Date; pinNew: boolean }, days: number) {
  return p.pinNew || Date.now() - p.createdAt.getTime() < days * 86_400_000;
}

function toCard(p: typeof products.$inferSelect & { variants: Variant[] }, newDays: number): CardProduct {
  const stock = p.variants.reduce((s, v) => s + v.stock, 0);
  const colors = new Map<string, string | null>();
  const sizes: string[] = [];
  for (const v of p.variants) {
    if (v.color && !colors.has(v.color)) colors.set(v.color, v.colorHex);
    if (v.size && !sizes.includes(v.size) && v.stock > 0) sizes.push(v.size);
  }
  // Lead with a colour that is in stock, so the drawn picture matches.
  const firstInStock = p.variants.find((v) => v.stock > 0 && v.color)?.color;
  const colorList = [...colors].map(([name, hex]) => ({ name, hex }));
  const live = p.variants.filter((v) => v.stock > 0);
  const prices = (live.length ? live : p.variants).map((v) => v.price ?? p.price);
  const price = prices.length ? Math.min(...prices) : p.price;
  colorList.sort((a, b) => Number(b.name === firstInStock) - Number(a.name === firstInStock));
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    nameNe: p.nameNe,
    brand: p.brand,
    condition: p.condition,
    grade: p.grade,
    batteryHealth: p.batteryHealth,
    price,
    priceFrom: new Set(prices).size > 1,
    // "Was" price is set for the base option; shift it with the lowest option.
    compareAtPrice: p.compareAtPrice ? p.compareAtPrice + (price - p.price) : null,
    image: p.images[0] ?? null,
    look: p.look,
    isNew: p.condition === 'new' && isNewProduct(p, newDays),
    soldOut: stock <= 0,
    fewLeft: stock > 0 && stock <= 2,
    colors: colorList,
    sizes,
  };
}

export async function getCategories() {
  return db
    .select()
    .from(categories)
    .where(eq(categories.isActive, true))
    .orderBy(asc(categories.sortOrder), asc(categories.name));
}

export const SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  newest: 'Newest',
} as const;
export type Sort = keyof typeof SORTS;

/** Price bands for the shop filter, in rupees. */
export const PRICE_BANDS = [
  { key: 'u20', label: 'Under Rs 20,000', min: 0, max: 20_000 },
  { key: '20-50', label: 'Rs 20,000 – 50,000', min: 20_000, max: 50_000 },
  { key: '50-100', label: 'Rs 50,000 – 1 lakh', min: 50_000, max: 100_000 },
  { key: 'o100', label: 'Over Rs 1 lakh', min: 100_000, max: 0 },
] as const;

interface ListOpts {
  categoryId?: string;
  newArrivalDays: number;
  newOnly?: boolean;
  /** 'used' also includes refurbished phones (both are pre-owned). */
  condition?: 'new' | 'used';
  brand?: string;
  priceBand?: string;
  sort?: Sort;
  limit?: number;
  excludeId?: string;
  featuredOnly?: boolean;
  withPhotos?: boolean;
}

/** In a category as its main one, or ticked under "Also show in". */
const inCategory = (id: string) =>
  or(eq(products.categoryId, id), sql`${products.extraCategoryIds} @> ${JSON.stringify([id])}::jsonb`)!;

function filters(opts: Pick<ListOpts, 'categoryId' | 'condition' | 'excludeId'>): SQL[] {
  const where: SQL[] = [eq(products.isActive, true)];
  if (opts.categoryId) where.push(inCategory(opts.categoryId));
  if (opts.excludeId) where.push(ne(products.id, opts.excludeId));
  if (opts.condition === 'new') where.push(eq(products.condition, 'new'));
  if (opts.condition === 'used') where.push(ne(products.condition, 'new'));
  return where;
}

async function findProducts(opts: ListOpts) {
  const where = filters(opts);
  if (opts.featuredOnly) where.push(eq(products.isFeatured, true));
  if (opts.withPhotos) where.push(sql`jsonb_array_length(${products.images}) > 0`);
  if (opts.brand) where.push(sql`lower(${products.brand}) = ${opts.brand.toLowerCase()}`);
  const band = PRICE_BANDS.find((b) => b.key === opts.priceBand);
  if (band) {
    if (band.min) where.push(gte(products.price, band.min * 100));
    if (band.max) where.push(lte(products.price, band.max * 100));
  }
  if (opts.newOnly) {
    const since = new Date(Date.now() - opts.newArrivalDays * 86_400_000);
    where.push(or(gte(products.createdAt, since), eq(products.pinNew, true))!);
  }

  const order =
    opts.sort === 'price-asc'
      ? [asc(products.price)]
      : opts.sort === 'price-desc'
        ? [desc(products.price)]
        : opts.newOnly || opts.sort === 'newest'
          ? [desc(products.createdAt)]
          : [desc(products.isFeatured), asc(products.sortOrder), desc(products.createdAt)];

  return db.query.products.findMany({
    where: and(...where),
    with: { variants: { orderBy: [asc(productVariants.sortOrder)] } },
    orderBy: order,
    limit: opts.limit,
  });
}

// Sold-out phones sink to the bottom so the grid leads with what's buyable.
const buyableFirst = <T extends { soldOut: boolean }>(xs: T[]) => xs.sort((a, b) => Number(a.soldOut) - Number(b.soldOut));

export async function listProducts(opts: ListOpts): Promise<CardProduct[]> {
  const rows = await findProducts(opts);
  return buyableFirst(rows.map((r) => toCard(r, opts.newArrivalDays)));
}

/** Brands with at least one active product (in this category / condition), for the shop filter. */
export async function listBrands(opts: Pick<ListOpts, 'categoryId' | 'condition'> = {}): Promise<string[]> {
  const rows = await db
    .selectDistinct({ brand: products.brand })
    .from(products)
    .where(and(...filters(opts), ne(products.brand, '')))
    .orderBy(asc(products.brand));
  return rows.map((r) => r.brand);
}

export async function getProductBySlug(slug: string) {
  return db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.isActive, true)),
    with: {
      variants: { orderBy: [asc(productVariants.sortOrder)] },
      category: true,
    },
  });
}

export async function getZones(includeHidden = false) {
  const rows = await db
    .select()
    .from(deliveryZones)
    .orderBy(asc(deliveryZones.sortOrder), asc(deliveryZones.name));
  return includeHidden ? rows : rows.filter((z) => z.status !== 'hidden');
}

/** One photo per category for the home-page tiles: its featured / first product with a photo. */
export async function categoryCovers(ids: string[]): Promise<Record<string, string>> {
  const rows = await db
    .select({ categoryId: products.categoryId, extra: products.extraCategoryIds, images: products.images })
    .from(products)
    .where(and(eq(products.isActive, true), sql`jsonb_array_length(${products.images}) > 0`))
    // Oldest first and featured last, so tiles differ from the hero and New Arrivals.
    .orderBy(asc(products.isFeatured), asc(products.sortOrder), asc(products.createdAt));
  const out: Record<string, string> = {};
  for (const id of ids) {
    const main = rows.find((r) => r.categoryId === id) ?? rows.find((r) => r.extra.includes(id));
    if (main) out[id] = main.images[0];
  }
  return out;
}
