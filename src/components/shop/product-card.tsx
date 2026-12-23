import Link from 'next/link';
import type { CardProduct } from '@/lib/catalog';
import { CONDITION_LABEL } from '@/lib/phone';
import { formatPrice } from '@/lib/utils';
import { ProductImage } from './product-image';
import { PhoneArt } from './phone-art';

/** Photo if there is one, otherwise the drawn phone in its first colour. */
export function ProductVisual({
  p,
  priority,
  sizes,
}: {
  p: Pick<CardProduct, 'image' | 'name' | 'look' | 'colors'>;
  priority?: boolean;
  sizes: string;
}) {
  if (p.image) {
    return <ProductImage src={p.image} alt={p.name} sizes={sizes} priority={priority} />;
  }
  return <PhoneArt look={p.look} color={p.colors[0]?.hex} label={p.name} />;
}

export function ProductCard({ p, priority }: { p: CardProduct; priority?: boolean }) {
  const off =
    p.compareAtPrice && p.compareAtPrice > p.price ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : 0;
  // At most one label, in order of importance.
  const label = p.soldOut
    ? 'Sold out'
    : p.condition !== 'new'
      ? `${CONDITION_LABEL[p.condition]}${p.grade ? ` · ${p.grade}` : ''}`
      : off > 0
        ? `−${off}%`
        : p.isNew
          ? 'New'
          : null;
  const note = p.condition !== 'new' && p.batteryHealth != null ? `Battery ${p.batteryHealth}%` : p.fewLeft && !p.soldOut ? 'Only a few left' : null;
  return (
    <Link href={`/p/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-white">
        <div className={`h-full w-full ${p.image ? '' : 'p-4'} transition-transform duration-700 ease-out group-hover:scale-[1.04] ${p.soldOut ? 'opacity-50' : ''}`}>
          <ProductVisual p={p} priority={priority} sizes="(min-width: 1024px) 25vw, 50vw" />
        </div>
        {label && (
          <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] backdrop-blur">
            {label}
          </span>
        )}
      </div>
      <div className="px-0.5 pt-3.5">
        <h3 className="font-sans text-[14px] leading-snug line-clamp-2">{p.name}</h3>
        <p className="mt-1 text-[14px]">
          <span className="text-muted-foreground">{p.priceFrom ? 'From ' : ''}</span>
          {formatPrice(p.price)}
          {off > 0 && <span className="ml-2 text-xs text-muted-foreground line-through">{formatPrice(p.compareAtPrice!)}</span>}
        </p>
        {note && <p className="mt-0.5 text-[12px] text-muted-foreground">{note}</p>}
      </div>
    </Link>
  );
}

export function ProductGrid({
  products,
  priorityCount = 0,
  columns = 4,
}: {
  products: CardProduct[];
  priorityCount?: number;
  /** Columns on desktop: 3 beside the shop's filter column, 4 full width. */
  columns?: 3 | 4;
}) {
  return (
    <div className={`grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-6 ${columns === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
      {products.map((p, i) => (
        <ProductCard key={p.id} p={p} priority={i < priorityCount} />
      ))}
    </div>
  );
}
