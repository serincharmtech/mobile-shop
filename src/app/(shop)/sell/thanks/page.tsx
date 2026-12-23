import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { getSettings, whatsappLink } from '@/lib/settings';
import { getSellRequestByRef } from '@/lib/sell';
import { WhatsAppIcon } from '@/components/shop/chat-icons';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Request received', robots: { index: false } };

export default async function SellThanksPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  if (!ref || !/^SR-\d{4}-\d{4}$/.test(ref)) notFound();
  const [r, s] = await Promise.all([getSellRequestByRef(ref), getSettings()]);
  if (!r) notFound();

  const phone = `${r.model}${r.storage ? ` ${r.storage}` : ''}`;
  const wa = whatsappLink(
    s.whatsapp,
    `Hi ${s.shopName}! I sent sell request ${r.refNumber} for my ${phone}. Here are photos of the front, back and sides:`
  );

  return (
    <div className="mx-auto max-w-lg px-5 pt-12 text-center sm:px-6">
      <CheckCircle2 className="mx-auto h-12 w-12 text-success" strokeWidth={1.4} />
      <p className="eyebrow mt-4">Request {r.refNumber}</p>
      <h1 className="mt-2 text-4xl">Thank you, {r.customerName.split(' ')[0]}!</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        We got the details of your <span className="font-medium text-foreground">{phone}</span>. We’ll message you on WhatsApp at{' '}
        <span className="font-medium text-foreground">{r.phone}</span> with a price, usually within a few hours.
      </p>
      <p lang="ne" className="mt-1 text-sm text-muted-foreground">हामी छिट्टै ह्वाट्सएपमा मूल्य पठाउँछौं।</p>

      <div className="mt-8 rounded-2xl border bg-card p-5 text-left">
        <p className="font-medium">Want a faster, more exact price?</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Send us 3–4 photos (front, back, sides) and, for iPhones, a screenshot of Settings → Battery → Battery Health.
        </p>
        <a href={wa} className="btn btn-whatsapp mt-4 h-12 w-full text-sm">
          <WhatsAppIcon className="h-5 w-5" /> Send photos on WhatsApp
        </a>
      </div>

      <Link href="/shop" className="mt-8 inline-block border-b border-foreground pb-0.5 text-sm">
        Meanwhile, see our phones
      </Link>
    </div>
  );
}
