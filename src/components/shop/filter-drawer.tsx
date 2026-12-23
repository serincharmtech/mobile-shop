'use client';

import { useEffect, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';

/**
 * Phones: a floating "Filters" button on the left that slides the filter
 * panel in from the left. Picking a filter (a link) closes it.
 * On desktop the same panel sits in the left column instead (see /shop).
 */
export function FilterDrawer({ active, children }: { active: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-4 z-40 flex h-12 items-center gap-2 rounded-full bg-night px-5 text-sm text-background shadow-[0_14px_30px_-12px_rgba(11,16,32,0.7)]"
      >
        <SlidersHorizontal className="h-4 w-4 text-gold" />
        Filters
        {active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[11px] font-semibold text-night">{active}</span>}
      </button>

      <div
        className={`fixed inset-0 z-50 bg-black/40 transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Filters"
        inert={!open}
        className={`fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-[340px] flex-col bg-background shadow-2xl transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <p className="font-serif text-2xl">Filters</p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close filters" className="-mr-2 p-2">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div
          className="flex-1 overflow-y-auto px-5 py-5"
          // Following a filter link closes the panel.
          onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
        >
          {children}
        </div>
      </aside>
    </div>
  );
}
