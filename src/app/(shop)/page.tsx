import Link from 'next/link';
import { ArrowRight, BadgeCheck, BatteryFull, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { getSettings, homeSectionOrder, splitLines, whatsappLink, type HomeSectionKey, type ShopSettings } from '@/lib/settings';
import { categoryCovers, getCategories, listProducts, type CardProduct } from '@/lib/catalog';
import { cld, cldSrcSet } from '@/lib/image';
import { formatPrice } from '@/lib/utils';
import { ProductCard, ProductGrid } from '@/components/shop/product-card';
import { PhoneArt } from '@/components/shop/phone-art';
import { WhatsAppIcon } from '@/components/shop/chat-icons';
import { TrustStrip } from '@/components/shop/trust-strip';
import { Ne } from '@/components/shop/ne';
import { HeroCarousel } from '@/components/shop/hero-carousel';

export const dynamic = 'force-dynamic';

/** New arrivals on the home page: one row (4 across on desktop, swipe on phones). */
const NEW_ROW = 4;

type Categories = Awaited<ReturnType<typeof getCategories>>;
type Products = Awaited<ReturnType<typeof listProducts>>;

/** Sections, their order and their text are edited in Admin → Home page. */
export default async function HomePage() {
  const s = await getSettings();
  const order = homeSectionOrder(s.homeSections);
  const wants = (k: HomeSectionKey) => order.includes(k);

  const [fresh, allCategories, used, featured] = await Promise.all([
    wants('new') ? listProducts({ newOnly: true, condition: 'new', newArrivalDays: s.newArrivalDays, limit: NEW_ROW }) : Promise.resolve([] as Products),
    wants('categories') ? getCategories() : Promise.resolve([] as Categories),
    wants('used') ? listProducts({ condition: 'used', newArrivalDays: s.newArrivalDays, limit: 8 }) : Promise.resolve([] as Products),
    // The hero shows the phones marked Featured in the admin (newest with a photo otherwise).
    wants('hero') ? listProducts({ featuredOnly: true, newArrivalDays: s.newArrivalDays, limit: 5 }) : Promise.resolve([] as Products),
  ]);
  // Between deliveries, show the latest phones instead of an empty section.
  const newIn = fresh.length >= NEW_ROW || !wants('new') ? fresh : await listProducts({ condition: 'new', newArrivalDays: s.newArrivalDays, limit: NEW_ROW });
  // Hero carousel: featured phones with a photo, topped up to 3 with the newest.
  let heroPicks = featured.filter((p) => p.image && !p.soldOut);
  if (wants('hero') && heroPicks.length < 3) {
    const latest = await listProducts({ withPhotos: true, condition: 'new', newArrivalDays: s.newArrivalDays, limit: 5 });
    for (const p of latest) if (heroPicks.length < 3 && !p.soldOut && !heroPicks.some((h) => h.id === p.id)) heroPicks.push(p);
  }
  if (!heroPicks.length && featured[0]) heroPicks = [featured[0]];
  const categories = allCategories.filter((c) => c.showOnHome);
  const covers = categories.length ? await categoryCovers(categories.map((c) => c.id)) : {};

  const render: Record<HomeSectionKey, () => React.ReactNode> = {
    hero: () => <Hero s={s} picks={heroPicks} />,
    trust: () => <TrustStrip items={s.trustItems} />,
    categories: () => <CategoryGrid s={s} categories={categories} covers={covers} />,
    new: () => <NewArrivals s={s} products={newIn} />,
    sell: () => <SellBanner s={s} />,
    used: () => <UsedPhones s={s} products={used} />,
    how: () => <HowItWorks s={s} />,
    visit: () => <Visit s={s} />,
  };

  return (
    <div className="pb-6">
      {order.map((k) => (
        <div key={k}>{render[k]()}</div>
      ))}
    </div>
  );
}

function SectionHead({ eyebrow, title, ne, href }: { eyebrow?: string; title: string; ne?: string; href?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 text-[30px] leading-tight sm:text-4xl">{title}</h2>
        {ne && <Ne className="mt-1 block text-sm">{ne}</Ne>}
      </div>
      {href && (
        <Link href={href} className="group flex shrink-0 items-center gap-1.5 pb-1 text-[13px] text-foreground/80 hover:text-foreground">
          View all <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

const Section = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <section className={`mx-auto max-w-6xl px-5 pt-20 sm:px-6 sm:pt-24 ${className}`}>{children}</section>
);

function Hero({ s, picks }: { s: ShopSettings; picks: CardProduct[] }) {
  const pick = picks[0];
  const slides = picks.flatMap((p) =>
    p.image
      ? [{ slug: p.slug, name: p.name, src: cld(p.image, 960), srcSet: cldSrcSet(p.image, [480, 960]), price: `${p.priceFrom ? 'From ' : ''}${formatPrice(p.price)}` }]
      : [],
  );
  if (s.heroImage) {
    return (
      <section className="relative overflow-hidden">
        <div className="relative h-[70vh] max-h-[640px] min-h-[440px]">
          <img
            src={cld(s.heroImage, 900)}
            srcSet={`${cld(s.heroImage, 600)} 600w, ${cld(s.heroImage, 900)} 900w, ${cld(s.heroImage, 1600)} 1600w`}
            sizes="100vw"
            alt=""
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-12 text-white sm:px-6">
            <HeroText s={s} />
          </div>
        </div>
      </section>
    );
  }
  return (
    <section className="relative overflow-hidden bg-night text-background">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_40%,hsl(222_40%_20%)_0%,transparent_60%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-14 sm:px-6 md:grid-cols-[1.1fr_1fr] md:pb-20 md:pt-20">
        <HeroText s={s} />
        {slides.length ? (
          <HeroCarousel slides={slides} />
        ) : pick && (
          <Link href={`/p/${pick.slug}`} className="group mx-auto block w-full max-w-[340px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
              {pick.image ? (
                <img
                  src={cld(pick.image, 960)}
                  srcSet={cldSrcSet(pick.image, [480, 960])}
                  sizes="340px"
                  alt={pick.name}
                  fetchPriority="high"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              ) : (
                <PhoneArt look={pick.look} color={pick.colors[0]?.hex} label={pick.name} className="p-8" />
              )}
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-3 px-1">
              <span className="truncate text-sm text-background/90">{pick.name}</span>
              <span className="shrink-0 text-sm text-gold">
                {pick.priceFrom ? 'From ' : ''}
                {formatPrice(pick.price)}
              </span>
            </div>
          </Link>
        )}
      </div>
    </section>
  );
}

function HeroText({ s }: { s: ShopSettings }) {
  return (
    <div className="max-w-xl">
      {s.heroEyebrow && <p className="eyebrow !text-gold">{s.heroEyebrow}</p>}
      <h1 className="mt-4 text-balance text-[44px] leading-[1.02] sm:text-[64px]">
        {s.heroTitle}
        {s.heroTitleItalic && (
          <>
            <br />
            <em className="font-medium text-gold">{s.heroTitleItalic}</em>
          </>
        )}
      </h1>
      {s.tagline && <p className="mt-5 max-w-md text-[15px] leading-relaxed text-background/70">{s.tagline}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <Link href="/shop" className="btn btn-accent h-12 px-8 text-sm">
          {s.heroPrimaryCta || 'Shop phones'}
        </Link>
        <Link href="/shop?condition=used" className="group flex items-center gap-1.5 text-sm text-gold hover:text-background">
          Secondhand phones <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

function SellBanner({ s }: { s: ShopSettings }) {
  return (
    <Section>
      <Link href="/sell" className="group flex flex-col gap-6 rounded-3xl bg-night px-7 py-10 text-background sm:flex-row sm:items-center sm:justify-between sm:px-12 sm:py-12">
        <span>
          <span className="eyebrow !text-gold">Sell or exchange</span>
          <span className="mt-3 block font-serif text-3xl leading-tight sm:text-4xl">{s.sellTitle}</span>
          <span className="mt-2 block max-w-lg text-sm leading-relaxed text-background/65">{s.sellText}</span>
        </span>
        <span className="btn btn-accent h-12 shrink-0 self-start px-7 text-sm sm:self-auto">
          Get a price <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </Section>
  );
}

/** Highlighted: secondhand phones are what most customers in Gaighat look for first. */
function UsedPhones({ s, products }: { s: ShopSettings; products: Products }) {
  if (products.length === 0) return null;
  return (
    <section className="mt-16 bg-[hsl(var(--gold)/0.10)] sm:mt-20">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-night px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
              {s.usedEyebrow}
            </p>
            <h2 className="mt-4 text-[34px] leading-tight sm:text-5xl">{s.usedTitle}</h2>
            {s.usedTitleNe && <Ne className="mt-1 block text-sm">{s.usedTitleNe}</Ne>}
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-foreground/75">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.5} /> Tested by our technician
              </li>
              <li className="flex items-center gap-2">
                <BatteryFull className="h-4 w-4 text-accent" strokeWidth={1.5} /> Battery health shown
              </li>
              <li className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-accent" strokeWidth={1.5} /> Shop warranty &amp; bill
              </li>
            </ul>
          </div>
          <Link href="/shop?condition=used" className="btn btn-dark h-11 px-6 text-sm">
            See all secondhand <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {/* Full rows only (4 or 8); the button leads to the rest. */}
        <ProductGrid products={products.slice(0, products.length >= 8 ? 8 : 4)} />
      </div>
    </section>
  );
}

function NewArrivals({ s, products }: { s: ShopSettings; products: Products }) {
  if (products.length === 0) return null;
  return (
    <Section>
      <SectionHead eyebrow={s.newEyebrow} title={s.newTitle} href="/new" />
      <div className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 sm:gap-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
        {products.slice(0, NEW_ROW).map((p) => (
          <div key={p.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
            <ProductCard p={p} />
          </div>
        ))}
      </div>
    </Section>
  );
}

function CategoryGrid({ s, categories, covers }: { s: ShopSettings; categories: Categories; covers: Record<string, string> }) {
  if (categories.length === 0) return null;
  return (
    <Section>
      <SectionHead eyebrow={s.categoriesEyebrow} title={s.categoriesTitle} />
      <div className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-4 sm:overflow-visible sm:px-0">
        {categories.map((c) => (
          <Link key={c.id} href={`/shop?c=${c.slug}`} className="group block w-[42%] shrink-0 snap-start sm:w-auto">
            <div className="aspect-square overflow-hidden rounded-2xl bg-white">
              {covers[c.id] ? (
                <img
                  src={cld(covers[c.id], 480)}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                />
              ) : (
                <div className="grid h-full place-items-center font-serif text-4xl text-foreground/20">{c.name.slice(0, 1)}</div>
              )}
            </div>
            <p className="mt-3 text-[15px]">{c.name}</p>
          </Link>
        ))}
      </div>
    </Section>
  );
}

function HowItWorks({ s }: { s: ShopSettings }) {
  const steps = splitLines(s.howSteps).slice(0, 6);
  if (steps.length === 0) return null;
  return (
    <Section>
      <SectionHead eyebrow={s.howEyebrow} title={s.howTitle} />
      <ol className="grid gap-10 border-t pt-10 sm:grid-cols-3">
        {steps.map(([t, d], i) => (
          <li key={`${t}-${i}`}>
            <span className="font-serif text-3xl text-accent">0{i + 1}</span>
            <p className="mt-3 font-medium">{t}</p>
            {d && <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{d}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Visit({ s }: { s: ShopSettings }) {
  return (
    <Section>
      <div className="grid gap-8 border-t pt-12 sm:grid-cols-2">
        <div>
          {s.visitEyebrow && <p className="eyebrow">{s.visitEyebrow}</p>}
          <h2 className="mt-2 text-[30px] leading-tight sm:text-4xl">{s.visitTitle}</h2>
        </div>
        <div className="space-y-4 text-sm">
          <p className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
            <span>{s.address}</span>
          </p>
          <p className="flex gap-3">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} /> {s.hours}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a href={whatsappLink(s.whatsapp, 'Hi! I have a question.')} className="btn btn-dark h-11 px-5 text-sm">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp us
            </a>
            <a href={s.mapUrl} target="_blank" rel="noopener" className="btn btn-outline h-11 px-5 text-sm">
              Directions
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
