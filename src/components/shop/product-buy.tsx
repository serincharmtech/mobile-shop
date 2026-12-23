'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useBag } from '@/lib/cart/store';
import { cn, formatPrice, variantLabel } from '@/lib/utils';
import { WhatsAppIcon, ViberIcon } from './chat-icons';

interface V {
  id: string;
  size: string;
  color: string;
  colorHex: string | null;
  price: number | null; // null = product price
  stock: number;
}

interface Props {
  product: { id: string; slug: string; name: string; price: number; compareAtPrice: number | null; image: string | null };
  variants: V[];
  whatsapp: string;
  viber: string;
  url: string;
}

function track(type: string, productId: string) {
  try {
    const source = localStorage.getItem('ph_src');
    navigator.sendBeacon?.('/api/track', JSON.stringify({ type, productId, source }));
  } catch {}
}

// Variant `size` holds the storage option (e.g. "8/256GB"); see schema.ts.
export function ProductBuy({ product, variants, whatsapp, viber, url }: Props) {
  const colors = useMemo(() => {
    const m = new Map<string, { hex: string | null; stock: number }>();
    for (const v of variants) {
      if (!v.color) continue;
      const cur = m.get(v.color);
      m.set(v.color, { hex: cur?.hex ?? v.colorHex, stock: (cur?.stock ?? 0) + v.stock });
    }
    return [...m].map(([name, x]) => ({ name, ...x }));
  }, [variants]);
  const sizes = useMemo(() => [...new Set(variants.map((v) => v.size).filter(Boolean))], [variants]);

  const [color, setColor] = useState(() => colors.find((c) => c.stock > 0)?.name ?? colors[0]?.name ?? '');
  // Pre-select the first storage option in stock, so one tap adds to cart.
  const [size, setSize] = useState(() => {
    const first = colors.find((c) => c.stock > 0)?.name ?? colors[0]?.name ?? '';
    return sizes.find((sz) => variants.some((v) => v.size === sz && v.color === first && v.stock > 0)) ?? '';
  });
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);
  const [copied, setCopied] = useState(false);
  const add = useBag((s) => s.add);

  const stockFor = (sz: string) =>
    variants.find((v) => v.size === sz && v.color === color)?.stock ?? 0;
  const selected = variants.find(
    (v) => v.color === color && v.size === (sizes.length ? size : '')
  );
  const totalStock = variants.reduce((s, v) => s + v.stock, 0);
  // Price of the chosen option; before a choice, the cheapest option in this colour.
  const priceOf = (v: V) => v.price ?? product.price;
  const inColour = variants.filter((v) => v.color === color && v.stock > 0);
  const price = selected ? priceOf(selected) : Math.min(...(inColour.length ? inColour : variants).map(priceOf), Infinity);
  const shownPrice = Number.isFinite(price) ? price : product.price;
  const fromPrice = !selected && new Set(variants.map(priceOf)).size > 1;
  const was = product.compareAtPrice ? product.compareAtPrice + (shownPrice - product.price) : 0;
  const off = was > shownPrice ? Math.round(((was - shownPrice) / was) * 100) : 0;
  const needSize = sizes.length > 0 && !size;

  // Sticky bar on phones appears once the main buttons scroll out of view.
  const ctaRef = useRef<HTMLDivElement>(null);
  const [showSticky, setShowSticky] = useState(false);
  useEffect(() => {
    const el = ctaRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setShowSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const message = [
    `Hi! I'd like to order:`,
    `• ${product.name}`,
    variantLabel(size, color) ? `• ${variantLabel(size, color)}` : '',
    `• ${formatPrice(shownPrice)}`,
    url,
    '',
    'Name:',
    'Address:',
  ]
    .filter((l, i) => l !== '' || i === 5)
    .join('\n');

  function addToBag() {
    setError('');
    if (needSize) {
      setError('Please choose the storage');
      document.getElementById('size-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!selected || selected.stock <= 0) {
      setError('This option is sold out');
      return;
    }
    add({
      variantId: selected.id,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      size: selected.size,
      color: selected.color,
      image: product.image,
      price: priceOf(selected),
      quantity: 1,
      maxStock: selected.stock,
    });
    setAdded(true);
  }

  const waHref = `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
  const viberHref = `viber://chat?number=%2B${viber.replace(/\D/g, '')}`;

  async function onViber() {
    track('viber_click', product.id);
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {}
  }

  const priceBlock = (
    <div className="flex items-baseline gap-3">
      <span className="text-[26px] font-medium tabular-nums">
        {fromPrice && <span className="mr-1 text-sm font-normal text-muted-foreground">From</span>}
        {formatPrice(shownPrice)}
      </span>
      {off > 0 && (
        <>
          <span className="text-sm text-muted-foreground line-through">{formatPrice(was)}</span>
          <span className="rounded-full bg-[hsl(var(--gold))] px-2 py-0.5 text-xs font-semibold text-night">Save {off}%</span>
        </>
      )}
    </div>
  );

  if (totalStock <= 0) {
    return (
      <div className="space-y-3">
        {priceBlock}
        <p className="rounded-xl border border-dashed px-4 py-3 text-sm">
          Sold out. Ask us — we can usually order it in within a few days.
          <span lang="ne" className="block text-xs text-muted-foreground">स्टक सकियो — अर्डर गर्न सकिन्छ</span>
        </p>
        <a
          href={waHref}
          onClick={() => track('whatsapp_click', product.id)}
          className="btn btn-whatsapp flex h-12 items-center justify-center gap-2 text-sm"
        >
          <WhatsAppIcon className="h-5 w-5" /> Ask on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {priceBlock}
      {colors.length > 0 && (
        <div>
          <p className="mb-2.5 text-[13px] text-muted-foreground">
            Colour <span className="ml-1 text-foreground">{color}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => {
                  setColor(c.name);
                  setError('');
                  setAdded(false);
                  // Keep a storage choice that exists in this colour.
                  if (size && !variants.some((v) => v.color === c.name && v.size === size && v.stock > 0)) {
                    setSize(sizes.find((sz) => variants.some((v) => v.color === c.name && v.size === sz && v.stock > 0)) ?? '');
                  }
                }}
                aria-pressed={color === c.name}
                title={c.name}
                className={cn(
                  'flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] transition-colors',
                  color === c.name ? 'border-foreground' : 'border-border hover:border-foreground/40',
                  c.stock <= 0 && 'opacity-40 line-through'
                )}
              >
                <span
                  className="h-4 w-4 rounded-full border border-foreground/15"
                  style={{ background: c.hex || '#d6d3d1' }}
                />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div id="size-picker">
          <p className="mb-2.5 text-[13px] text-muted-foreground">
            Storage <span className="ml-1 text-muted-foreground/70">(RAM / storage)</span>
          </p>
          <div className="grid grid-cols-3 gap-2">
            {sizes.map((sz) => {
              const st = stockFor(sz);
              return (
                <button
                  key={sz}
                  type="button"
                  disabled={st <= 0}
                  onClick={() => {
                    setSize(sz);
                    setError('');
                    setAdded(false);
                  }}
                  aria-pressed={size === sz}
                  className={cn(
                    'h-11 rounded-full border text-[13px] transition-colors',
                    size === sz ? 'border-foreground bg-foreground text-background' : 'hover:border-foreground/40',
                    st <= 0 && 'cursor-not-allowed text-muted-foreground line-through opacity-50'
                  )}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="min-h-5 text-sm">
        {error ? (
          <p className="text-destructive">{error}</p>
        ) : selected && selected.stock > 0 && selected.stock <= 3 ? (
          <p className="text-accent">Only {selected.stock} left</p>
        ) : selected && selected.stock > 0 ? (
          <p className="flex items-center gap-1.5 text-success">
            <Check className="h-4 w-4" /> In stock · ready for same-day delivery
          </p>
        ) : null}
      </div>

      <div ref={ctaRef} className="space-y-2">
        {added ? (
          <Link
            href="/bag"
            className="btn btn-dark flex h-12 items-center justify-center gap-2 text-sm"
          >
            <Check className="h-4 w-4" /> Added — View cart &amp; checkout
          </Link>
        ) : (
          <button
            type="button"
            onClick={addToBag}
            className="btn btn-dark flex h-12 w-full items-center justify-center text-sm"
          >
            Add to cart
          </button>
        )}
        <div className="grid grid-cols-2 gap-2">
          <a
            href={waHref}
            onClick={() => track('whatsapp_click', product.id)}
            className="btn btn-outline flex h-12 items-center justify-center gap-2 text-sm"
          >
            <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Order on WhatsApp
          </a>
          <a
            href={viberHref}
            onClick={onViber}
            className="btn btn-outline flex h-12 items-center justify-center gap-2 text-sm"
          >
            <ViberIcon className="h-4 w-4 text-[#7360f2]" /> Viber
          </a>
        </div>
        {copied && <p className="text-center text-xs text-muted-foreground">Order message copied. Paste it in the Viber chat.</p>}
      </div>

      {/* Mobile sticky bar */}
      <div
        className={cn(
          'pb-safe fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t bg-background/95 px-3 pt-3 backdrop-blur transition-transform duration-200 lg:hidden',
          showSticky ? 'translate-y-0' : 'translate-y-full'
        )}
        aria-hidden={!showSticky}
      >
        <a
          href={waHref}
          onClick={() => track('whatsapp_click', product.id)}
          tabIndex={showSticky ? 0 : -1}
          className="btn btn-whatsapp grid h-12 w-12 shrink-0 place-items-center"
          aria-label="Order on WhatsApp"
        >
          <WhatsAppIcon className="h-5 w-5" />
        </a>
        {added ? (
          <Link href="/bag" tabIndex={showSticky ? 0 : -1} className="btn btn-dark flex h-12 flex-1 items-center justify-center text-sm">
            View cart
          </Link>
        ) : (
          <button
            type="button"
            onClick={addToBag}
            tabIndex={showSticky ? 0 : -1}
            className="btn btn-dark flex h-12 flex-1 items-center justify-center gap-2 text-sm"
          >
            Add to cart · {formatPrice(shownPrice)}
          </button>
        )}
      </div>
    </div>
  );
}
