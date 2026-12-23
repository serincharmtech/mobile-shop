'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface NavItem {
  href: string;
  label: string;
  /** Stands out in gold (Secondhand phones). */
  highlight?: boolean;
}

/** The shop menu. The page you are on is underlined and scrolled into view on phones. */
export function HeaderNav({ items }: { items: NavItem[] }) {
  return (
    <Suspense fallback={<Menu items={items} current={null} />}>
      <ActiveMenu items={items} />
    </Suspense>
  );
}

function ActiveMenu({ items }: { items: NavItem[] }) {
  const path = usePathname();
  const params = useSearchParams();
  // Pick the most specific item that matches this page: /shop?c=iphone → iPhone.
  const here = (href: string) => {
    const u = new URL(href, 'http://x');
    if (u.pathname !== path) return -1;
    let score = 1;
    for (const [k, v] of u.searchParams) {
      if (params.get(k) !== v) return -1;
      score++;
    }
    // "All phones" (/shop) only when no category or type is chosen.
    if (u.pathname === '/shop' && u.searchParams.size === 0 && (params.get('c') || params.get('condition'))) return -1;
    return score;
  };
  let current: string | null = null;
  let best = 0;
  for (const it of items) {
    const sc = here(it.href);
    if (sc > best) {
      best = sc;
      current = it.href;
    }
  }
  return <Menu items={items} current={current} />;
}

function Menu({ items, current }: { items: NavItem[]; current: string | null }) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current;
    const el = ul?.querySelector<HTMLElement>('[aria-current="page"]');
    if (ul && el && (el.offsetLeft < ul.scrollLeft || el.offsetLeft + el.offsetWidth > ul.scrollLeft + ul.clientWidth)) {
      ul.scrollTo({ left: el.offsetLeft - ul.clientWidth / 2 + el.offsetWidth / 2, behavior: 'smooth' });
    }
  }, [current]);
  return (
    <ul
      ref={list}
      className="no-scrollbar relative mx-auto flex max-w-6xl items-center gap-7 overflow-x-auto whitespace-nowrap px-5 text-[13px] sm:px-6 lg:justify-center"
    >
      {items.map((it) => {
        const on = it.href === current;
        return (
          <li key={it.href}>
            <Link
              href={it.href}
              aria-current={on ? 'page' : undefined}
              className={cn(
                'relative block py-3 transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-center after:scale-x-0 after:bg-foreground after:transition-transform',
                on ? 'text-foreground after:scale-x-100' : 'text-foreground/60 hover:text-foreground'
              )}
            >
              {it.highlight ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--gold)/0.18)] px-3 py-1 font-medium text-[hsl(36_60%_32%)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
                  {it.label}
                </span>
              ) : (
                it.label
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
