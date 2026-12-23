import { BadgeCheck, Truck, ScanSearch, Repeat2, Sparkles } from 'lucide-react';
import { DEFAULT_SETTINGS, splitLines } from '@/lib/settings';

const ICONS = [BadgeCheck, Truck, ScanSearch, Repeat2];

/** The shop's promises in one quiet row. Text comes from Admin → Home page (English part of each line). */
export function TrustStrip({ items = DEFAULT_SETTINGS.trustItems }: { items?: string }) {
  const rows = splitLines(items).slice(0, 4);
  if (rows.length === 0) return null;
  return (
    <div className="border-b">
      <ul className="no-scrollbar mx-auto flex max-w-6xl gap-8 overflow-x-auto px-5 py-5 sm:justify-between sm:px-6">
        {rows.map(([en], i) => {
          const Icon = ICONS[i] ?? Sparkles;
          return (
            <li key={`${en}-${i}`} className="flex shrink-0 items-center gap-2.5 text-[13px] text-foreground/80">
              <Icon className="h-4 w-4 text-accent" strokeWidth={1.5} />
              {en}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
