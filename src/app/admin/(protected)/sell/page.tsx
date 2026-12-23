import Link from 'next/link';
import { Repeat2 } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { listSellRequests } from '@/lib/sell';
import { SELL_STATUS_LABEL, SELL_STATUS_TONE as STATUS_TONE, SCREEN_LABEL } from '@/lib/sell-labels';
import type { SellStatus } from '@/lib/db/schema';
import { cn, formatPrice, timeAgo } from '@/lib/utils';
import { PageTitle } from '@/components/admin/form';

export const dynamic = 'force-dynamic';

const TABS: { key: string; label: string; statuses?: SellStatus[] }[] = [
  { key: 'open', label: 'To answer', statuses: ['new', 'contacted', 'offered'] },
  { key: 'bought', label: 'Bought', statuses: ['bought'] },
  { key: 'rejected', label: 'Not bought', statuses: ['rejected'] },
  { key: 'all', label: 'All' },
];

export default async function SellRequestsPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  await requireAdmin();
  const { t } = await searchParams;
  const tab = TABS.find((x) => x.key === t) ?? TABS[0];
  const rows = await listSellRequests(tab.statuses);

  return (
    <div>
      <PageTitle>Sell requests</PageTitle>
      <p className="-mt-3 mb-4 text-sm text-muted-foreground">
        People who want to sell or exchange their old phone (from the <Link href="/sell" target="_blank" className="underline">Sell page</Link>). Reply on WhatsApp with an offer, then update the status.
      </p>
      <div className="mb-4 flex gap-1">
        {TABS.map((x) => (
          <Link
            key={x.key}
            href={`/admin/sell?t=${x.key}`}
            className={cn('rounded-full border px-3 py-1.5 text-[13px]', x.key === tab.key ? 'border-foreground bg-foreground text-background' : 'bg-card')}
          >
            {x.label}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-sm border bg-card px-4 py-10 text-center text-sm text-muted-foreground">Nothing here yet.</p>
      ) : (
        <ul className="divide-y rounded-sm border bg-card">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/sell/${r.id}`} className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-secondary/40">
                <span className="min-w-0">
                  <span className="block font-medium">
                    {r.model} {r.storage && r.storage !== 'Not sure' ? `· ${r.storage}` : ''}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {r.brand} · screen {SCREEN_LABEL[r.checks.screen].toLowerCase()} · {r.customerName}, {r.area} · {timeAgo(r.createdAt)}
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className={cn('rounded-sm px-2 py-0.5 font-medium', STATUS_TONE[r.status])}>{SELL_STATUS_LABEL[r.status]}</span>
                    {r.wantsExchange && (
                      <span className="inline-flex items-center gap-1 rounded-sm bg-amber-100 px-2 py-0.5 font-medium text-amber-900">
                        <Repeat2 className="h-3 w-3" /> Exchange
                      </span>
                    )}
                  </span>
                </span>
                <span className="shrink-0 text-right text-xs">
                  {r.expectedPrice != null && <span className="block text-muted-foreground">wants {formatPrice(r.expectedPrice)}</span>}
                  {r.offerPrice != null && <span className="block font-medium">offer {formatPrice(r.offerPrice)}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
