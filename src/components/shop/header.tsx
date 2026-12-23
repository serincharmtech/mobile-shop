import Link from 'next/link';
import type { ShopSettings } from '@/lib/settings';
import type { Category } from '@/lib/db/schema';
import { BagLink } from './bag-link';
import { HeaderNav } from './header-nav';
import { Logo } from './logo';

export function Header({ s, categories }: { s: ShopSettings; categories: Category[] }) {
  // A short menu: the categories ticked "In top menu" (Admin → Categories);
  // everything else is in the shop's filter list.
  const items = [
    { href: '/shop', label: 'All phones' },
    { href: '/shop?condition=used', label: 'Secondhand', highlight: true },
    ...categories.filter((c) => c.showInMenu).map((c) => ({ href: `/shop?c=${c.slug}`, label: c.name })),
    { href: '/sell', label: 'Sell your phone' },
  ];
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      {s.announcement && <p className="bg-night px-4 py-2 text-center text-[11px] tracking-wide text-background/80">{s.announcement}</p>}

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:h-[72px] sm:px-6">
        <Link href="/" aria-label={`${s.shopName} home`} className="min-w-0">
          <Logo name={s.shopName} />
        </Link>
        <div className="flex items-center gap-5">
          <BagLink compact />
        </div>
      </div>

      <nav aria-label="Shop">
        <HeaderNav items={items} />
      </nav>
    </header>
  );
}
