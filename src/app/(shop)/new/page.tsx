import type { Metadata } from 'next';
import Link from 'next/link';
import { getSettings } from '@/lib/settings';
import { listProducts } from '@/lib/catalog';
import { ProductGrid } from '@/components/shop/product-card';
import { Ne } from '@/components/shop/ne';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'New Arrivals' };

export default async function NewPage() {
  const s = await getSettings();
  const products = await listProducts({ newOnly: true, newArrivalDays: s.newArrivalDays });

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
      <p className="eyebrow">Just arrived</p>
      <h1 className="mt-1 text-4xl">
        New Arrivals <Ne className="text-lg">नयाँ आगमन</Ne>
      </h1>
      <div className="gold-rule mt-3" />
      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        The latest phones and accessories in our shop. Popular colours sell out fast — message us to reserve one.
      </p>
      <div className="mt-8">
        {products.length > 0 ? (
          <ProductGrid products={products} priorityCount={2} />
        ) : (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">New stock is on its way.</p>
            <Link href="/shop" className="mt-4 inline-block border-b border-foreground pb-0.5 text-sm">
              Browse everything in stock
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
