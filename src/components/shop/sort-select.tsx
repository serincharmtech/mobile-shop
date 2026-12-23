'use client';

import { useRouter } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

/** "Sort by" menu above the shop grid; changing it reloads the list. */
export function SortSelect({ value, options }: { value: string; options: { href: string; value: string; label: string }[] }) {
  const router = useRouter();
  return (
    <label className="relative shrink-0">
      <span className="sr-only">Sort by</span>
      <select
        value={value}
        onChange={(e) => {
          const o = options.find((x) => x.value === e.target.value);
          if (o) router.push(o.href, { scroll: false });
        }}
        className="h-9 cursor-pointer appearance-none rounded-full border bg-background pl-4 pr-9 text-[13px] outline-none hover:border-foreground/40 focus-visible:border-foreground"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
    </label>
  );
}
