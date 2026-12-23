import Link from 'next/link';
import { Clock, MapPin, Phone } from 'lucide-react';
import type { ShopSettings } from '@/lib/settings';
import { telLink, viberLink, whatsappLink } from '@/lib/settings';
import { WhatsAppIcon, ViberIcon } from './chat-icons';
import { Logo } from './logo';

export function Footer({ s }: { s: ShopSettings }) {
  const socials = [
    { href: s.facebookUrl, label: 'Facebook' },
    { href: s.instagramUrl, label: 'Instagram' },
    { href: s.tiktokUrl, label: 'TikTok' },
  ].filter((x) => x.href);

  return (
    <footer className="mt-20 bg-night text-background">
      <div className="h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <Logo name={s.shopName} light size="lg" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-background/70">{s.tagline}</p>
          <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-gold/80">Genuine · Checked · Local</p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="eyebrow !text-gold/70">Visit or call</p>
          <a href={s.mapUrl} target="_blank" rel="noopener" className="flex gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <span>
              {s.address}
              {s.addressNe && (
                <span lang="ne" className="block text-background/60">
                  {s.addressNe}
                </span>
              )}
              <span className="mt-0.5 block text-xs text-background/60 underline underline-offset-4">Open in Maps</span>
            </span>
          </a>
          <a href={telLink(s.phone)} className="flex items-center gap-2.5">
            <Phone className="h-4 w-4 text-gold" /> {s.phone}
          </a>
          <p className="flex items-center gap-2.5 text-background/70">
            <Clock className="h-4 w-4 text-gold" /> {s.hours}
          </p>
          <div className="flex gap-2 pt-1">
            <a href={whatsappLink(s.whatsapp)} className="btn h-9 bg-background/10 px-4 text-xs hover:bg-background/20">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp
            </a>
            <a href={viberLink(s.viber)} className="btn h-9 bg-background/10 px-4 text-xs hover:bg-background/20">
              <ViberIcon className="h-4 w-4" /> Viber
            </a>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          <p className="eyebrow !text-gold/70">Shop</p>
          <Link href="/new" className="block">New arrivals</Link>
          <Link href="/shop" className="block">All phones</Link>
          <Link href="/shop?condition=used" className="block">Secondhand phones</Link>
          <Link href="/sell" className="block">Sell or exchange your phone</Link>
          <Link href="/help#delivery" className="block">Delivery areas</Link>
          <Link href="/help#warranty" className="block">Warranty &amp; returns</Link>
          {socials.length > 0 && (
            <div className="flex gap-4 pt-3 text-background/70">
              {socials.map((x) => (
                <a key={x.label} href={x.href} target="_blank" rel="noopener" className="underline-offset-4 hover:underline">
                  {x.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-col items-center justify-between gap-1.5 border-t border-background/10 px-5 py-4 text-center text-[11px] text-background/50 sm:flex-row sm:px-8">
        <p>© {new Date().getFullYear()} {s.shopName} · Gaighat, Udayapur, Nepal</p>
        <p>
          Created by <span className="font-medium text-background/80">Serin Charm Tech</span> · 2026
        </p>
      </div>
    </footer>
  );
}
