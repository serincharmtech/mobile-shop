import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronDown, Repeat2, ShieldCheck, Truck } from 'lucide-react';
import { getSettings } from '@/lib/settings';
import { getProductBySlug, getZones, listProducts } from '@/lib/catalog';
import { cld, cldSrcSet } from '@/lib/image';
import { demoPhotoCredits } from '@/lib/demo-catalog';
import { CONDITION_LABEL, GRADES, gradeLabel } from '@/lib/phone';
import { formatPrice } from '@/lib/utils';
import { ProductGallery, type GalleryPhoto } from '@/components/shop/product-gallery';
import { ProductBuy } from '@/components/shop/product-buy';
import { ProductGrid } from '@/components/shop/product-card';
import { PhoneArt } from '@/components/shop/phone-art';
import { PolicyList } from '@/components/shop/policy-list';
import { Ne } from '@/components/shop/ne';

export const dynamic = 'force-dynamic';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3010';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound(); // here too, so the 404 status is set before the page streams
  const cond = p.condition === 'new' ? '' : `${CONDITION_LABEL[p.condition]} · `;
  const low = lowestPrice(p);
  const desc = `${cond}${formatPrice(low)} · Same-day delivery in Gaighat · Check before you pay · Cash, eSewa or Khalti.`;
  return {
    title: p.name,
    description: p.description ? `${p.description.slice(0, 120)} — ${desc}` : desc,
    openGraph: {
      title: `${p.name} — ${formatPrice(low)}`,
      description: desc,
      images: p.images[0] ? [new URL(cld(p.images[0], 1200, 'h_630,c_pad,b_white'), APP_URL).href] : [],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [p, s, zones] = await Promise.all([getProductBySlug(slug), getSettings(), getZones()]);
  if (!p) notFound();

  const related = p.categoryId
    ? await listProducts({ categoryId: p.categoryId, newArrivalDays: s.newArrivalDays, limit: 4, excludeId: p.id })
    : [];
  const activeZones = zones.filter((z) => z.status === 'active');
  const url = `${APP_URL}/p/${p.slug}`;
  const inStock = p.variants.some((v) => v.stock > 0);
  const firstColor =
    p.variants.find((v) => v.stock > 0 && v.colorHex)?.colorHex ?? p.variants.find((v) => v.colorHex)?.colorHex ?? null;
  const used = p.condition !== 'new';
  const grade = GRADES.find((g) => g.key === p.grade);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    brand: p.brand ? { '@type': 'Brand', name: p.brand } : undefined,
    image: p.images.map((i) => new URL(cld(i, 800), APP_URL).href),
    description: p.description ?? undefined,
    itemCondition: used ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
    offers: {
      '@type': 'Offer',
      priceCurrency: 'NPR',
      price: (lowestPrice(p) / 100).toFixed(0),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url,
    },
  };

  const photos: GalleryPhoto[] = p.images.map((img, i) => ({
    src: cld(img, 960),
    srcSet: cldSrcSet(img, [480, 720, 960]),
    zoomSrc: cld(img, 1800),
    thumb: cld(img, 160),
    alt: i === 0 ? p.name : `${p.name}, photo ${i + 1}`,
  }));
  const credits = demoPhotoCredits(p.slug, p.images);

  // One quiet line under the name: condition, grade, battery, warranty.
  const facts = [
    CONDITION_LABEL[p.condition],
    used && p.grade ? `Grade ${p.grade}` : null,
    p.batteryHealth != null ? `Battery ${p.batteryHealth}%` : null,
    p.warranty,
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl pb-8 lg:px-6 lg:pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="lg:grid lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          {photos.length > 0 ? (
            <ProductGallery photos={photos} />
          ) : (
            <div className="aspect-[4/5] overflow-hidden bg-white lg:rounded-2xl">
              <PhoneArt look={p.look} color={firstColor} label={p.name} className="p-8" />
            </div>
          )}
          {credits.length > 0 && (
            <p className="px-4 pt-3 text-[10px] leading-relaxed text-muted-foreground/70 lg:px-0">
              Sample photos, Wikimedia Commons:{' '}
              {credits.map((c, i) => (
                <span key={c.src}>
                  {i > 0 && ' · '}
                  <a href={c.source} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                    {c.artist}
                  </a>{' '}
                  ({c.license})
                </span>
              ))}
            </p>
          )}
        </div>

        <div className="px-5 pt-6 lg:px-0 lg:pt-2">
          {p.brand && <p className="eyebrow">{p.brand}</p>}
          <h1 className="mt-2 text-[34px] leading-[1.1] sm:text-[40px]">{p.name}</h1>
          {p.nameNe && <Ne className="mt-1 block text-sm">{p.nameNe}</Ne>}
          <p className="mt-3 text-[13px] text-muted-foreground">{facts.join('  ·  ')}</p>

          <div className="mt-7">
            <ProductBuy
              product={{
                id: p.id,
                slug: p.slug,
                name: p.name,
                price: p.price,
                compareAtPrice: p.compareAtPrice,
                image: p.images[0] ?? null,
              }}
              variants={p.variants.map((v) => ({
                id: v.id,
                size: v.size,
                color: v.color,
                colorHex: v.colorHex,
                price: v.price,
                stock: v.stock,
              }))}
              whatsapp={s.whatsapp}
              viber={s.viber}
              url={url}
            />
          </div>

          <ul className="mt-8 space-y-3 text-[13px] text-muted-foreground">
            {activeZones.length > 0 && (
              <li className="flex gap-3">
                <Truck className="h-4 w-4 shrink-0 text-foreground/70" strokeWidth={1.5} />
                <span>
                  {activeZones[0].eta} delivery in {activeZones.map((z) => z.name).join(', ')}
                  {activeZones[0].fee === 0 ? ', free' : `, ${formatPrice(activeZones[0].fee)}`}. Check the phone, then pay.
                </span>
              </li>
            )}
            <li className="flex gap-3">
              <ShieldCheck className="h-4 w-4 shrink-0 text-foreground/70" strokeWidth={1.5} />
              <span>
                Genuine, tested by us, with a bill.{p.warranty ? ` ${p.warranty}.` : ''}
              </span>
            </li>
            <li className="flex gap-3">
              <Repeat2 className="h-4 w-4 shrink-0 text-foreground/70" strokeWidth={1.5} />
              <span>
                Have an old phone?{' '}
                <Link href="/sell" className="text-foreground underline underline-offset-4">
                  Exchange it and pay less
                </Link>
              </span>
            </li>
          </ul>

          <div className="mt-10 divide-y border-y">
            {p.description && (
              <Panel title="Overview" open>
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground/85">{p.description}</p>
              </Panel>
            )}
            {p.specs.length > 0 && (
              <Panel title="Specifications" ne="विवरण" open={!p.description}>
                <dl className="divide-y text-sm">
                  {p.specs.map((x) => (
                    <div key={x.label} className="grid grid-cols-[38%_1fr] gap-3 py-2.5">
                      <dt className="text-muted-foreground">{x.label}</dt>
                      <dd>{x.value}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            )}
            {used && (
              <Panel title="Condition report" ne="फोनको अवस्था" open>
                <dl className="divide-y text-sm">
                  <Row label="Condition">{CONDITION_LABEL[p.condition]}</Row>
                  {p.grade && (
                    <Row label="Grade">
                      {gradeLabel(p.grade)}
                      {grade && <span className="block text-xs text-muted-foreground">{grade.hint}</span>}
                    </Row>
                  )}
                  {p.batteryHealth != null && <Row label="Battery health">{p.batteryHealth}%</Row>}
                  {p.warranty && <Row label="Warranty">{p.warranty}</Row>}
                  {p.inBox && <Row label="Comes with">{p.inBox}</Row>}
                </dl>
                <p className="mt-3 text-xs text-muted-foreground">
                  Tested by us: calls, cameras, speakers, mic, charging, Wi-Fi, fingerprint / Face ID. Not locked to any account.
                </p>
              </Panel>
            )}
            {!used && p.inBox && (
              <Panel title="What’s in the box" ne="बाकसमा के छ">
                <p className="text-sm">{p.inBox}</p>
              </Panel>
            )}
            <Panel id="warranty" title="Warranty" ne="वारेन्टी">
              <PolicyList text={s.warrantyPolicy} />
            </Panel>
            <Panel title="Checking, exchange & returns" ne="जाँच र फिर्ता">
              <PolicyList text={s.exchangePolicy} />
            </Panel>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="px-4 pt-20 lg:px-0">
          <h2 className="mb-6 text-2xl">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
      {/* room for the mobile sticky bar */}
      <div className="h-16 lg:hidden" />
    </div>
  );
}

/** Cheapest option in stock (storage options can have their own price). */
function lowestPrice(p: { price: number; variants: { price: number | null; stock: number }[] }) {
  const live = p.variants.filter((v) => v.stock > 0);
  const prices = (live.length ? live : p.variants).map((v) => v.price ?? p.price);
  return prices.length ? Math.min(...prices) : p.price;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[38%_1fr] gap-3 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Panel({
  id,
  title,
  ne,
  open,
  children,
}: {
  id?: string;
  title: string;
  ne?: string;
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details id={id} open={open} className="group scroll-mt-40">
      <summary className="flex items-center justify-between py-4 text-sm font-medium">
        <span>
          {title} {ne && <Ne className="ml-1 text-xs">{ne}</Ne>}
        </span>
        <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}
