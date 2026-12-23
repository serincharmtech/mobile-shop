'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { and, eq, inArray, like, ne, sql } from 'drizzle-orm';
import { db } from '@/lib/db';
import { conditionEnum, products, productVariants, type Spec } from '@/lib/db/schema';
import { CAMERA_OPTIONS, KIND_OPTIONS, SCREEN_OPTIONS, type PhoneLookFull } from '@/lib/phone';
import { requireAdmin } from '@/lib/auth';
import { slugify, toPaisa } from '@/lib/utils';

const ProductSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short'),
  nameNe: z.string().trim().optional(),
  slug: z.string().trim().optional(),
  categoryId: z.string().uuid().optional().or(z.literal('')),
  extraCategoryIds: z.array(z.string().uuid()).max(30),
  price: z.coerce.number().positive('Price must be more than 0'),
  compareAtPrice: z.coerce.number().min(0).optional(),
  description: z.string().optional(),
  brand: z.string().trim().max(40).default(''),
  condition: z.enum(conditionEnum.enumValues).default('new'),
  grade: z.string().trim().max(4).optional(),
  batteryHealth: z.coerce.number().int().min(1).max(100).optional(),
  warranty: z.string().trim().max(80).optional(),
  inBox: z.string().trim().max(200).optional(),
  specs: z.string().optional(),
  lookKind: z.enum(KIND_OPTIONS.map((k) => k.key) as [string, ...string[]]).default('phone'),
  lookCamera: z.enum(CAMERA_OPTIONS.map((k) => k.key) as [string, ...string[]]).default('triple'),
  lookScreen: z.enum(SCREEN_OPTIONS.map((k) => k.key) as [string, ...string[]]).default('punch'),
  images: z.array(z.string().url()).max(12),
  variants: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        size: z.string().trim().max(24),
        color: z.string().trim().max(40),
        colorHex: z.string().nullable().optional(),
        price: z.coerce.number().min(0).nullable().optional(), // rupees
        stock: z.coerce.number().int().min(0),
      })
    )
    .min(1),
  isActive: z.boolean(),
  pinNew: z.boolean(),
  isFeatured: z.boolean(),
  sortOrder: z.coerce.number().int().default(0),
});

/** "Display | 6.7" AMOLED" per line → specs. A colon or tab works too. */
function parseSpecs(text?: string): Spec[] {
  return (text ?? '')
    .split('\n')
    .map((l) => l.split(/\s*[|:\t]\s*/))
    .filter(([label, ...rest]) => label?.trim() && rest.join(' ').trim())
    .slice(0, 40)
    .map(([label, ...rest]) => ({ label: label.trim().slice(0, 40), value: rest.join(': ').trim().slice(0, 160) }));
}

async function uniqueSlug(base: string, excludeId?: string) {
  const taken = await db
    .select({ slug: products.slug })
    .from(products)
    .where(and(like(products.slug, `${base}%`), excludeId ? ne(products.id, excludeId) : undefined));
  const set = new Set(taken.map((t) => t.slug));
  if (!set.has(base)) return base;
  for (let i = 2; ; i++) if (!set.has(`${base}-${i}`)) return `${base}-${i}`;
}

export async function saveProduct(id: string | null, formData: FormData) {
  await requireAdmin();
  const parsed = ProductSchema.safeParse({
    name: formData.get('name'),
    nameNe: formData.get('nameNe') || undefined,
    slug: formData.get('slug') || undefined,
    categoryId: formData.get('categoryId') || '',
    extraCategoryIds: formData.getAll('extraCategoryIds').map(String),
    price: formData.get('price'),
    compareAtPrice: formData.get('compareAtPrice') || undefined,
    description: formData.get('description') || undefined,
    brand: formData.get('brand') || '',
    condition: formData.get('condition') || 'new',
    grade: formData.get('grade') || undefined,
    batteryHealth: formData.get('batteryHealth') || undefined,
    warranty: formData.get('warranty') || undefined,
    inBox: formData.get('inBox') || undefined,
    specs: formData.get('specs') || undefined,
    lookKind: formData.get('lookKind') || 'phone',
    lookCamera: formData.get('lookCamera') || 'triple',
    lookScreen: formData.get('lookScreen') || 'punch',
    images: JSON.parse(String(formData.get('images') || '[]')),
    variants: JSON.parse(String(formData.get('variants') || '[]')),
    isActive: formData.get('isActive') === 'on',
    pinNew: formData.get('pinNew') === 'on',
    isFeatured: formData.get('isFeatured') === 'on',
    sortOrder: formData.get('sortOrder') || 0,
  });
  const back = id ? `/admin/products/${id}` : '/admin/products/new';
  if (!parsed.success) {
    redirect(`${back}?err=${encodeURIComponent(parsed.error.issues[0].message)}`);
  }
  const d = parsed.data;

  // Drop duplicate storage/colour combos (keep the first).
  const seen = new Set<string>();
  const variants = d.variants.filter((v) => {
    const k = `${v.size}\u0000${v.color}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const slug = await uniqueSlug(slugify(d.slug || d.name) || 'item', id ?? undefined);
  const values = {
    name: d.name,
    nameNe: d.nameNe || null,
    slug,
    categoryId: d.categoryId || null,
    extraCategoryIds: d.extraCategoryIds.filter((c) => c !== d.categoryId),
    price: toPaisa(d.price),
    compareAtPrice: d.compareAtPrice ? toPaisa(d.compareAtPrice) : null,
    description: d.description?.trim() || null,
    brand: d.brand,
    condition: d.condition,
    // Grade and battery only mean something for pre-owned phones.
    grade: d.condition === 'new' ? null : d.grade || null,
    batteryHealth: d.condition === 'new' ? null : (d.batteryHealth ?? null),
    warranty: d.warranty || null,
    inBox: d.inBox || null,
    specs: parseSpecs(d.specs),
    look: { kind: d.lookKind, camera: d.lookCamera, screen: d.lookScreen } as PhoneLookFull,
    images: d.images,
    isActive: d.isActive,
    pinNew: d.pinNew,
    isFeatured: d.isFeatured,
    sortOrder: d.sortOrder,
    updatedAt: new Date(),
  };

  let productId = id;
  if (id) {
    await db.update(products).set(values).where(eq(products.id, id));
  } else {
    const [row] = await db.insert(products).values(values).returning({ id: products.id });
    productId = row.id;
  }

  // Sync variants: delete removed, update existing, insert new.
  const existing = await db.select().from(productVariants).where(eq(productVariants.productId, productId!));
  const byCombo = new Map(existing.map((v) => [`${v.size}\u0000${v.color}`, v]));
  const byId = new Map(existing.map((v) => [v.id, v]));
  const keep = new Set<string>();
  const plan = variants.map((v, i) => {
    const match = (v.id && byId.get(v.id)) || byCombo.get(`${v.size}\u0000${v.color}`);
    if (match) keep.add(match.id);
    return { match, v, i };
  });
  const remove = existing.filter((v) => !keep.has(v.id)).map((v) => v.id);
  if (remove.length) await db.delete(productVariants).where(inArray(productVariants.id, remove));
  for (const { match, v, i } of plan) {
    const data = {
      size: v.size,
      color: v.color,
      colorHex: v.color ? v.colorHex || null : null,
      price: v.price ? toPaisa(v.price) : null,
      stock: v.stock,
      sortOrder: i,
    };
    if (match) await db.update(productVariants).set(data).where(eq(productVariants.id, match.id));
    else await db.insert(productVariants).values({ ...data, productId: productId! });
  }

  revalidatePath('/', 'layout');
  redirect(`/admin/products?ok=${encodeURIComponent(`Saved “${d.name}”`)}`);
}

export async function deleteProduct(id: string) {
  await requireAdmin();
  await db.delete(products).where(eq(products.id, id));
  revalidatePath('/', 'layout');
  redirect('/admin/products?ok=Product%20deleted');
}

/** "Copy" on the products list: a hidden copy with the same details and options (stock 0), ready to edit. */
export async function duplicateProduct(id: string) {
  await requireAdmin();
  const src = await db.query.products.findFirst({ where: eq(products.id, id), with: { variants: true } });
  if (!src) redirect('/admin/products?err=Product%20not%20found');
  const { id: _id, createdAt: _c, updatedAt: _u, variants, ...rest } = src;
  void _id;
  void _c;
  void _u;
  const slug = await uniqueSlug(`${src.slug.replace(/^demo-/, '')}-copy`);
  const [row] = await db
    .insert(products)
    .values({ ...rest, name: `${src.name} (copy)`, slug, isActive: false, isFeatured: false })
    .returning({ id: products.id });
  if (variants.length) {
    await db.insert(productVariants).values(
      variants.map((v) => ({ productId: row.id, size: v.size, color: v.color, colorHex: v.colorHex, price: v.price, stock: 0, sortOrder: v.sortOrder }))
    );
  }
  revalidatePath('/admin/products');
  redirect(`/admin/products/${row.id}?ok=${encodeURIComponent('Copy made. It is hidden until you tick “Show in shop”.')}`);
}

/** Bulk actions on the products list. `op` is show | hide | feature | unfeature | move:<categoryId> | add:<categoryId> | remove:<categoryId> | delete */
export async function bulkProducts(formData: FormData) {
  await requireAdmin();
  const ids = formData.getAll('ids').map(String).filter((x) => /^[0-9a-f-]{36}$/i.test(x));
  const op = String(formData.get('op') || '');
  const back = String(formData.get('back') || '/admin/products');
  const to = (msg: string, key = 'ok') => redirect(`${back}${back.includes('?') ? '&' : '?'}${key}=${encodeURIComponent(msg)}`);
  if (!ids.length) to('Tick at least one product first', 'err');
  const where = inArray(products.id, ids);
  const [kind, cat] = op.split(':');
  const now = new Date();
  switch (kind) {
    case 'show':
    case 'hide':
      await db.update(products).set({ isActive: kind === 'show', updatedAt: now }).where(where);
      break;
    case 'feature':
    case 'unfeature':
      await db.update(products).set({ isFeatured: kind === 'feature', updatedAt: now }).where(where);
      break;
    case 'move':
      if (!cat) to('Pick a category', 'err');
      await db
        .update(products)
        .set({ categoryId: cat, extraCategoryIds: sql`${products.extraCategoryIds} - ${cat}::text`, updatedAt: now })
        .where(where);
      break;
    case 'add':
      if (!cat) to('Pick a category', 'err');
      await db
        .update(products)
        .set({
          extraCategoryIds: sql`case when ${products.categoryId} = ${cat}::uuid or ${products.extraCategoryIds} @> ${JSON.stringify([cat])}::jsonb then ${products.extraCategoryIds} else ${products.extraCategoryIds} || ${JSON.stringify([cat])}::jsonb end`,
          updatedAt: now,
        })
        .where(where);
      break;
    case 'remove':
      if (!cat) to('Pick a category', 'err');
      await db
        .update(products)
        .set({ extraCategoryIds: sql`${products.extraCategoryIds} - ${cat}::text`, updatedAt: now })
        .where(where);
      await db.update(products).set({ categoryId: null }).where(and(where, eq(products.categoryId, cat)));
      break;
    case 'delete':
      await db.delete(products).where(where);
      break;
    default:
      to('Choose what to do with the ticked products', 'err');
  }
  revalidatePath('/', 'layout');
  to(`${ids.length} product${ids.length === 1 ? '' : 's'} updated`);
}
