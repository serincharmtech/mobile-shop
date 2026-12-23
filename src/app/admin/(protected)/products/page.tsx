import Link from 'next/link';
import { asc, desc } from 'drizzle-orm';
import { Copy, ExternalLink, Plus, Search, Star } from 'lucide-react';
import { db } from '@/lib/db';
import { categories as categoriesTable, products, productVariants } from '@/lib/db/schema';
import { getSettings } from '@/lib/settings';
import { isNewProduct } from '@/lib/catalog';
import { CONDITION_LABEL } from '@/lib/phone';
import { cld } from '@/lib/image';
import { cn, formatPrice } from '@/lib/utils';
import { Flash, PageTitle } from '@/components/admin/form';
import { bulkProducts, duplicateProduct } from './actions';
import { BulkBar } from './bulk-bar';

export const dynamic = 'force-dynamic';

type Params = { ok?: string; err?: string; q?: string; c?: string; st?: string };

const STATUS = {
  shown: 'In shop',
  hidden: 'Hidden',
  featured: 'Featured',
  used: 'Secondhand',
  low: 'Low stock (1–2)',
  out: 'Sold out',
} as const;
type Status = keyof typeof STATUS;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const [s, rows, cats] = await Promise.all([
    getSettings(),
    db.query.products.findMany({
      with: { variants: { orderBy: [asc(productVariants.sortOrder)] }, category: true },
      orderBy: [desc(products.isFeatured), asc(products.sortOrder), desc(products.createdAt)],
    }),
    db.select().from(categoriesTable).orderBy(asc(categoriesTable.sortOrder), asc(categoriesTable.name)),
  ]);
  const catName = new Map(cats.map((c) => [c.id, c.name]));
  const stockOf = (r: (typeof rows)[number]) => r.variants.reduce((t, v) => t + v.stock, 0);
  const inCat = (r: (typeof rows)[number], id: string) =>
    id === 'none' ? !r.categoryId && r.extraCategoryIds.length === 0 : r.categoryId === id || r.extraCategoryIds.includes(id);
  const status = (p.st && p.st in STATUS ? p.st : '') as Status | '';
  const matchStatus = (r: (typeof rows)[number], st: Status) => {
    const n = stockOf(r);
    return st === 'shown' ? r.isActive : st === 'hidden' ? !r.isActive : st === 'featured' ? r.isFeatured : st === 'used' ? r.condition !== 'new' : st === 'low' ? n > 0 && n <= 2 : n === 0;
  };
  const q = (p.q ?? '').trim().toLowerCase();
  const matchQ = (r: (typeof rows)[number]) => !q || `${r.name} ${r.brand} ${r.slug}`.toLowerCase().includes(q);

  const list = rows.filter((r) => matchQ(r) && (!p.c || inCat(r, p.c)) && (!status || matchStatus(r, status)));

  const href = (patch: Partial<Params>) => {
    const u = new URLSearchParams();
    const next = { q: p.q, c: p.c, st: p.st, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) u.set(k, v);
    const qs = u.toString();
    return qs ? `/admin/products?${qs}` : '/admin/products';
  };
  const back = href({});
  const countCat = (id: string) => rows.filter((r) => matchQ(r) && inCat(r, id) && (!status || matchStatus(r, status))).length;
  const countSt = (st: Status) => rows.filter((r) => matchQ(r) && (!p.c || inCat(r, p.c)) && matchStatus(r, st)).length;

  return (
    <div>
      <PageTitle
        action={
          <Link href="/admin/products/new" className="inline-flex h-9 items-center gap-1.5 bg-foreground px-3 text-sm text-background">
            <Plus className="h-4 w-4" /> Add product
          </Link>
        }
      >
        Products
      </PageTitle>
      <Flash ok={p.ok} err={p.err} />

      <form action="/admin/products" className="relative mb-3">
        {p.c && <input type="hidden" name="c" value={p.c} />}
        {p.st && <input type="hidden" name="st" value={p.st} />}
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          name="q"
          defaultValue={p.q}
          placeholder="Search by name or brand"
          className="h-10 w-full rounded-sm border bg-card pl-9 pr-3 text-[15px] focus-visible:border-foreground focus-visible:outline-none"
        />
      </form>

      <div className="mb-2 flex flex-wrap gap-1.5">
        <Chip href={href({ c: undefined })} on={!p.c}>All categories · {rows.filter((r) => matchQ(r) && (!status || matchStatus(r, status))).length}</Chip>
        {cats.map((c) => (
          <Chip key={c.id} href={href({ c: c.id })} on={p.c === c.id}>
            {c.name} · {countCat(c.id)}
          </Chip>
        ))}
        <Chip href={href({ c: 'none' })} on={p.c === 'none'}>No category · {countCat('none')}</Chip>
      </div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        <Chip href={href({ st: undefined })} on={!status} subtle>Any status</Chip>
        {(Object.keys(STATUS) as Status[]).map((k) => (
          <Chip key={k} href={href({ st: k })} on={status === k} subtle>
            {STATUS[k]} · {countSt(k)}
          </Chip>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="rounded-sm border bg-card p-8 text-center text-sm text-muted-foreground">
          {rows.length === 0 ? 'No products yet. Add your first phone!' : 'No products match these filters.'}
        </p>
      ) : (
        <form action={bulkProducts} className="rounded-sm border bg-card">
          <input type="hidden" name="back" value={back} />
          <BulkBar categories={cats.map((c) => ({ id: c.id, name: c.name }))} total={list.length} />
          <ul className="divide-y">
            {list.map((r) => {
              const stock = stockOf(r);
              const extra = r.extraCategoryIds.map((id) => catName.get(id)).filter(Boolean);
              return (
                <li key={r.id} className="flex items-center gap-3 p-3 hover:bg-secondary/40">
                  <input type="checkbox" name="ids" value={r.id} aria-label={`Tick ${r.name}`} className="h-4 w-4 shrink-0 accent-foreground" />
                  <Link href={`/admin/products/${r.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="h-16 w-12 shrink-0 overflow-hidden rounded-sm bg-secondary">
                      {r.images[0] && <img src={cld(r.images[0], 120)} alt="" className="h-full w-full object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate font-medium">
                        {r.isFeatured && <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500" aria-label="Featured" />}
                        <span className="truncate">{r.name}</span>
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {formatPrice(r.price)} · {r.category?.name ?? 'No category'}
                        {extra.length > 0 && ` + ${extra.join(', ')}`}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1 text-[11px]">
                        {!r.isActive && <span className="rounded-sm bg-muted px-1.5 py-0.5">Hidden</span>}
                        {r.condition !== 'new' && <span className="rounded-sm bg-night px-1.5 py-0.5 text-gold">{CONDITION_LABEL[r.condition]}{r.grade ? ` · ${r.grade}` : ''}</span>}
                        {r.condition === 'new' && isNewProduct(r, s.newArrivalDays) && <span className="rounded-sm bg-foreground px-1.5 py-0.5 text-background">New</span>}
                        {r.images.length === 0 && <span className="rounded-sm bg-amber-100 px-1.5 py-0.5 text-amber-900">No photo</span>}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={stock === 0 ? 'font-medium text-destructive' : stock <= 2 ? 'font-medium text-amber-700' : 'font-medium'}>{stock}</p>
                      <p className="text-[11px] text-muted-foreground">in stock</p>
                    </div>
                  </Link>
                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      formAction={duplicateProduct.bind(null, r.id)}
                      title="Make a copy (e.g. another used unit of the same model)"
                      className="grid h-8 w-8 place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Copy className="h-4 w-4" />
                      <span className="sr-only">Copy {r.name}</span>
                    </button>
                    {r.isActive && (
                      <a href={`/p/${r.slug}`} target="_blank" title="View in shop" className="grid h-8 w-8 place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-foreground">
                        <ExternalLink className="h-4 w-4" />
                        <span className="sr-only">View {r.name} in shop</span>
                      </a>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </form>
      )}
    </div>
  );
}

function Chip({ href, on, subtle, children }: { href: string; on: boolean; subtle?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        'rounded-full border px-3 py-1 text-xs transition-colors',
        on ? (subtle ? 'border-foreground bg-secondary font-medium' : 'border-foreground bg-foreground text-background') : 'bg-card hover:border-foreground/40'
      )}
    >
      {children}
    </Link>
  );
}
