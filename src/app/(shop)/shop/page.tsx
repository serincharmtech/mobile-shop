import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/settings';
import { getCategories, listBrands, listProducts, PRICE_BANDS, SORTS, type Sort } from '@/lib/catalog';
import { ProductGrid } from '@/components/shop/product-card';
import { FilterDrawer } from '@/components/shop/filter-drawer';
import { SortSelect } from '@/components/shop/sort-select';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type Params = { c?: string; condition?: string; brand?: string; price?: string; sort?: string };

function title(p: Params, catName?: string) {
  if (catName) return catName;
  if (p.condition === 'used') return 'Secondhand phones';
  if (p.condition === 'new') return 'Brand-new phones';
  if (p.brand) return `${p.brand} phones`;
  return 'All phones';
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const p = await searchParams;
  const cat = p.c ? (await getCategories()).find((x) => x.slug === p.c) : undefined;
  return { title: title(p, cat?.name) };
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const [s, categories] = await Promise.all([getSettings(), getCategories()]);
  const active = p.c ? categories.find((x) => x.slug === p.c) : undefined;
  const condition = p.condition === 'used' || p.condition === 'new' ? p.condition : undefined;
  // Only brands that have phones here, so a brand never leads to an empty page.
  const brands = await listBrands({ categoryId: active?.id, condition });
  const sort: Sort = p.sort && p.sort in SORTS ? (p.sort as Sort) : 'featured';
  const brand = brands.find((b) => b.toLowerCase() === p.brand?.toLowerCase());
  const products = await listProducts({
    categoryId: active?.id,
    condition,
    brand,
    priceBand: p.price,
    sort,
    newArrivalDays: s.newArrivalDays,
  });

  /** Link that changes one filter and keeps the others. */
  const href = (patch: Partial<Params>) => {
    const q = new URLSearchParams();
    const next = { c: active?.slug, condition, brand, price: p.price, sort: sort === 'featured' ? undefined : sort, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    const qs = q.toString();
    return qs ? `/shop?${qs}` : '/shop';
  };
  const filtered = !!(active || condition || brand || p.price);

  const activeCount = [active, condition, brand, p.price].filter(Boolean).length;

  const panel = (
    <div className="space-y-8 text-[14px]">
      <Group title="Condition">
        <Opt href={href({ condition: undefined })} on={!condition}>All phones</Opt>
        <Opt href={href({ condition: 'new' })} on={condition === 'new'}>Brand new</Opt>
        <Opt href={href({ condition: 'used' })} on={condition === 'used'} gold>
          Secondhand
        </Opt>
      </Group>
      <Group title="Category">
        <Opt href={href({ c: undefined })} on={!active}>All categories</Opt>
        {categories.map((cat) => (
          <Opt key={cat.id} href={href({ c: cat.slug })} on={active?.id === cat.id}>
            {cat.name}
          </Opt>
        ))}
      </Group>
      {brands.length > 1 && (
        <Group title="Brand">
          <Opt href={href({ brand: undefined })} on={!brand}>All brands</Opt>
          {brands.map((b) => (
            <Opt key={b} href={href({ brand: b })} on={brand === b}>
              {b}
            </Opt>
          ))}
        </Group>
      )}
      <Group title="Price">
        <Opt href={href({ price: undefined })} on={!p.price}>Any price</Opt>
        {PRICE_BANDS.map((b) => (
          <Opt key={b.key} href={href({ price: b.key })} on={p.price === b.key}>
            {b.label}
          </Opt>
        ))}
      </Group>
      {filtered && (
        <Link href="/shop" className="inline-block text-[13px] text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Clear all filters
        </Link>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-6 sm:pt-14 lg:pb-10">
      <div className="lg:grid lg:grid-cols-[210px_1fr] lg:gap-14">
        {/* Desktop: filters in a left column that stays on screen while you scroll. */}
        <aside className="hidden lg:block">
          <div className="no-scrollbar sticky top-[184px] max-h-[calc(100vh-200px)] overflow-y-auto pb-6">{panel}</div>
        </aside>
        {/* Phones: a floating Filters button on the left opens the same panel. */}
        <FilterDrawer active={activeCount}>{panel}</FilterDrawer>

        <div>
          <h1 className="text-4xl sm:text-5xl">{title({ ...p, brand }, active?.name)}</h1>
          <div className="mt-4 flex items-center justify-between gap-3 border-b pb-4">
            <p className="text-sm text-muted-foreground">
              {products.length} {products.length === 1 ? 'product' : 'products'}
            </p>
            <SortSelect
              value={sort}
              options={(Object.keys(SORTS) as Sort[]).map((k) => ({ value: k, label: SORTS[k], href: href({ sort: k === 'featured' ? undefined : k }) }))}
            />
          </div>

          <div className="mt-8">
            {products.length > 0 ? (
              <ProductGrid products={products} priorityCount={2} columns={3} />
            ) : (
              <div className="py-20 text-center text-muted-foreground">
                <p>Nothing matches these filters right now.</p>
                <p className="mt-1 text-sm">Message us on WhatsApp. We can often get the phone you want within a few days.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-3">{title}</p>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

function Opt({ href, on, gold, children }: { href: string; on: boolean; gold?: boolean; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={on ? 'true' : undefined}
        className={cn(
          'flex items-center gap-2.5 rounded-lg py-1.5 transition-colors',
          on ? 'font-medium text-foreground' : 'text-foreground/60 hover:text-foreground'
        )}
      >
        <span
          aria-hidden
          className={cn(
            'grid h-4 w-4 shrink-0 place-items-center rounded-full border',
            on ? 'border-foreground' : 'border-foreground/25'
          )}
        >
          {on && <span className="h-2 w-2 rounded-full bg-foreground" />}
        </span>
        <span className={cn(gold && 'rounded-full bg-[hsl(var(--gold)/0.18)] px-2 py-0.5 text-[hsl(36_60%_32%)]')}>{children}</span>
      </Link>
    </li>
  );
}
