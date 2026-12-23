import Link from 'next/link';
import { asc, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '@/lib/db';
import { categories, products } from '@/lib/db/schema';
import { requireAdmin } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { Card, Flash, PageTitle, inputCls } from '@/components/admin/form';
import { SubmitButton } from '@/components/admin/ui';

export const dynamic = 'force-dynamic';

async function save(id: string | null, formData: FormData) {
  'use server';
  await requireAdmin();
  const name = String(formData.get('name') || '').trim();
  if (name.length < 2) redirect('/admin/categories?err=Name%20is%20too%20short');
  const values = {
    name,
    nameNe: String(formData.get('nameNe') || '').trim() || null,
    slug: slugify(String(formData.get('slug') || '') || name),
    sortOrder: Number(formData.get('sortOrder') || 0),
    isActive: formData.get('isActive') === 'on',
    showOnHome: formData.get('showOnHome') === 'on',
    showInMenu: formData.get('showInMenu') === 'on',
  };
  try {
    if (id) await db.update(categories).set(values).where(eq(categories.id, id));
    else await db.insert(categories).values(values);
  } catch {
    redirect('/admin/categories?err=A%20category%20with%20that%20link%20already%20exists');
  }
  revalidatePath('/', 'layout');
  redirect('/admin/categories?ok=Saved');
}

async function remove(id: string) {
  'use server';
  await requireAdmin();
  await db.update(products).set({ extraCategoryIds: sql`${products.extraCategoryIds} - ${id}::text` });
  await db.delete(categories).where(eq(categories.id, id));
  revalidatePath('/', 'layout');
  redirect('/admin/categories?ok=Deleted');
}

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const { ok, err } = await searchParams;
  const [rows, prods] = await Promise.all([
    db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name)),
    db.select({ main: products.categoryId, extra: products.extraCategoryIds }).from(products),
  ]);
  const count = (id: string) => prods.filter((p) => p.main === id || p.extra.includes(id)).length;

  return (
    <div className="space-y-4">
      <PageTitle>Categories</PageTitle>
      <p className="-mt-2 text-sm text-muted-foreground">
        Categories appear in this order. Untick “In top menu” to keep the header short; the category still shows in the shop’s filter list. A product has one main category and can also show in others
        (Products → edit → “Also show in”, or tick several products and use “Also show in”).
      </p>
      <Flash ok={ok} err={err} />
      {rows.map((c) => (
        <Card key={c.id}>
          <form action={save.bind(null, c.id)} className="grid grid-cols-2 gap-2 sm:grid-cols-[2fr_2fr_1fr_80px]">
            <input name="name" defaultValue={c.name} required className={inputCls} aria-label="Name" />
            <input name="nameNe" lang="ne" defaultValue={c.nameNe ?? ''} placeholder="नेपाली नाम" className={inputCls} aria-label="Nepali name" />
            <input name="slug" defaultValue={c.slug} className={inputCls} aria-label="Link" />
            <input name="sortOrder" type="number" defaultValue={c.sortOrder} className={inputCls} aria-label="Order" title="Order (lower first)" />
            <div className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm sm:col-span-4">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" name="isActive" defaultChecked={c.isActive} className="accent-foreground" /> Shown in shop
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" name="showInMenu" defaultChecked={c.showInMenu} className="accent-foreground" /> In top menu
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" name="showOnHome" defaultChecked={c.showOnHome} className="accent-foreground" /> Tile on home page
              </label>
              <Link href={`/admin/products?c=${c.id}`} className="text-muted-foreground underline underline-offset-4 hover:text-foreground">
                {count(c.id)} products →
              </Link>
              <span className="ml-auto flex gap-2">
                <SubmitButton variant="outline" className="h-9">Save</SubmitButton>
                <SubmitButton
                  variant="ghost"
                  className="h-9"
                  formAction={remove.bind(null, c.id)}
                  confirm={`Delete “${c.name}”? Its products stay, just without this category.`}
                >
                  Delete
                </SubmitButton>
              </span>
            </div>
          </form>
        </Card>
      ))}
      <Card title="Add category">
        <form action={save.bind(null, null)} className="grid grid-cols-2 gap-2 sm:grid-cols-[2fr_2fr_80px_auto]">
          <input name="name" required placeholder="e.g. Gaming phones" className={inputCls} />
          <input name="nameNe" lang="ne" placeholder="गेमिङ फोन" className={inputCls} />
          <input name="sortOrder" type="number" defaultValue={rows.length} className={inputCls} aria-label="Order" />
          <input type="hidden" name="isActive" value="on" />
          <input type="hidden" name="showOnHome" value="on" />
          <input type="hidden" name="showInMenu" value="on" />
          <SubmitButton className="h-10">Add</SubmitButton>
        </form>
      </Card>
    </div>
  );
}
