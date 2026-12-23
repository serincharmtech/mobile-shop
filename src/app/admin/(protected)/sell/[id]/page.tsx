import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { eq } from 'drizzle-orm';
import { ArrowLeft, Phone, Repeat2 } from 'lucide-react';
import { db } from '@/lib/db';
import { sellRequests, sellStatusEnum } from '@/lib/db/schema';
import { requireAdmin } from '@/lib/auth';
import { updateSellRequest } from '@/lib/sell';
import { BODY_LABEL, SCREEN_LABEL, SELL_STATUS_LABEL, SELL_STATUS_TONE as STATUS_TONE, ageLabel } from '@/lib/sell-labels';
import { SOURCE_LABEL } from '@/lib/order-labels';
import { getSettings, telLink, whatsappLink } from '@/lib/settings';
import { cn, formatDateTime, formatPrice, fromPaisa } from '@/lib/utils';
import { Card, F, Flash, inputCls } from '@/components/admin/form';
import { SubmitButton } from '@/components/admin/ui';
import { WhatsAppIcon } from '@/components/shop/chat-icons';

export const dynamic = 'force-dynamic';

async function save(id: string, formData: FormData) {
  'use server';
  await requireAdmin();
  const res = await updateSellRequest({
    id,
    status: String(formData.get('status')) as (typeof sellStatusEnum.enumValues)[number],
    offerPrice: formData.get('offerPrice') as string,
    adminNote: String(formData.get('adminNote') || ''),
  });
  if (!res.ok) redirect(`/admin/sell/${id}?err=${encodeURIComponent(res.error)}`);
  revalidatePath('/admin', 'layout');
  redirect(`/admin/sell/${id}?ok=Saved`);
}

export default async function SellRequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; err?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const { ok, err } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [[r], s] = await Promise.all([db.select().from(sellRequests).where(eq(sellRequests.id, id)), getSettings()]);
  if (!r) notFound();

  const phone = `${r.model}${r.storage && r.storage !== 'Not sure' ? ` ${r.storage}` : ''}`;
  const offerText = r.offerPrice
    ? `Namaste ${r.customerName}! Thank you for your request ${r.refNumber}. For your ${phone} we can offer ${formatPrice(r.offerPrice)}${r.wantsExchange ? ' off a new phone' : ' in cash'}, after checking the phone. When can we see it? — ${s.shopName}`
    : `Namaste ${r.customerName}! This is ${s.shopName} about your request ${r.refNumber} for your ${phone}. Could you send a few photos (front, back, sides) and a screenshot of Settings → Battery?`;
  const c = r.checks;

  return (
    <div className="space-y-4">
      <Link href="/admin/sell" className="inline-flex items-center gap-1 text-sm text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Sell requests
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-3xl">{phone}</h1>
          <p className="text-xs text-muted-foreground">
            {r.refNumber} · {formatDateTime(r.createdAt)}
            {r.source && ` · found us on ${SOURCE_LABEL[r.source]}`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-[11px]">
          {r.wantsExchange && (
            <span className="inline-flex items-center gap-1 rounded-sm bg-amber-100 px-2 py-0.5 font-medium text-amber-900">
              <Repeat2 className="h-3 w-3" /> Wants to exchange
            </span>
          )}
          <span className={cn('rounded-sm px-2 py-0.5 font-medium', STATUS_TONE[r.status])}>{SELL_STATUS_LABEL[r.status]}</span>
        </div>
      </div>

      <Flash ok={ok} err={err} />

      <div className="grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
        <Card title="The phone">
          <dl className="divide-y text-sm">
            <Row k="Brand">{r.brand}</Row>
            <Row k="Model">{r.model}</Row>
            <Row k="Storage">{r.storage ?? 'Not given'}</Row>
            <Row k="Age">{ageLabel(r.ageMonths)}</Row>
            <Row k="Screen">{SCREEN_LABEL[c.screen]}</Row>
            <Row k="Body">{BODY_LABEL[c.body]}</Row>
            <Row k="Everything works">{c.works ? 'Yes' : 'No — something has a problem'}</Row>
            <Row k="Battery health">{c.battery ? `${c.battery}%` : 'Not given'}</Row>
            <Row k="Box / bill">{[c.box && 'Box', c.bill && 'Bill'].filter(Boolean).join(' + ') || 'Neither'}</Row>
            <Row k="Wants">{r.expectedPrice != null ? formatPrice(r.expectedPrice) : 'No price given'}</Row>
          </dl>
          {r.notes && <p className="mt-3 whitespace-pre-line rounded-sm bg-secondary p-3 text-sm">{r.notes}</p>}
        </Card>

        <Card title="Seller">
          <p className="font-medium">{r.customerName}</p>
          <p className="text-sm text-muted-foreground">
            {r.phone} · {r.area}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <a href={telLink(r.phone)} className="btn btn-dark h-11 text-sm">
              <Phone className="h-4 w-4" /> Call
            </a>
            <a href={whatsappLink(`977${r.phone}`, offerText)} target="_blank" rel="noopener" className="btn btn-whatsapp h-11 text-sm">
              <WhatsAppIcon className="h-4 w-4" /> {r.offerPrice ? 'Send offer' : 'Ask photos'}
            </a>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {r.offerPrice ? 'The WhatsApp message includes your offer price.' : 'Save an offer price below and the button sends it.'}
          </p>

          <form action={save.bind(null, r.id)} className="mt-5 space-y-3 border-t pt-4">
            <F label="Status">
              <select name="status" defaultValue={r.status} className={inputCls}>
                {sellStatusEnum.enumValues.map((k) => (
                  <option key={k} value={k}>
                    {SELL_STATUS_LABEL[k]}
                  </option>
                ))}
              </select>
            </F>
            <F label="Your offer (Rs)">
              <input name="offerPrice" type="number" inputMode="numeric" min={0} defaultValue={r.offerPrice != null ? fromPaisa(r.offerPrice) : ''} className={inputCls} />
            </F>
            <F label="Private note">
              <textarea name="adminNote" rows={3} defaultValue={r.adminNote ?? ''} placeholder="e.g. small dent on corner, Face ID works" className={`${inputCls} h-auto py-2`} />
            </F>
            <SubmitButton className="w-full">Save</SubmitButton>
          </form>
        </Card>
      </div>
    </div>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[40%_1fr] gap-3 py-2">
      <dt className="text-muted-foreground">{k}</dt>
      <dd>{children}</dd>
    </div>
  );
}
