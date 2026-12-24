import { cache } from 'react';
import { eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { settings as settingsTable } from '@/lib/db/schema';
import { DEFAULT_POPUP, type PopupConfig } from '@/lib/popup';

export interface ShopSettings {
  shopName: string;
  tagline: string;
  taglineNe: string;
  announcement: string;
  phone: string; // shown + tel: link, e.g. 98XXXXXXXX
  whatsapp: string; // digits incl. country code, e.g. 97798XXXXXXXX
  viber: string; // digits incl. country code
  address: string;
  addressNe: string;
  mapUrl: string;
  hours: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  esewaId: string;
  esewaQrUrl: string;
  khaltiId: string;
  khaltiQrUrl: string;
  exchangePolicy: string; // one point per line
  warrantyPolicy: string; // one point per line
  sellPolicy: string; // one point per line, shown on /sell
  newArrivalDays: number;
  freeDeliveryAbove: number; // rupees, 0 = never free
  heroImage: string;

  // ── Home page (edited in /admin/homepage) ──
  /** Visible sections in display order, comma separated. See HOME_SECTIONS. */
  homeSections: string;
  heroEyebrow: string;
  heroTitle: string;
  heroTitleItalic: string;
  heroPrimaryCta: string;
  trustItems: string; // one per line: "English | नेपाली"
  sellTitle: string;
  sellText: string;
  sellTextNe: string;
  usedEyebrow: string;
  usedTitle: string;
  usedTitleNe: string;
  newEyebrow: string;
  newTitle: string;
  newTitleNe: string;
  categoriesEyebrow: string;
  categoriesTitle: string;
  howEyebrow: string;
  howTitle: string;
  howSteps: string; // one per line: "Title | description | नेपाली"
  visitEyebrow: string;
  visitTitle: string;

  /** Welcome pop-up (edited in /admin/popup). Read it through normalizePopup(). */
  popup: PopupConfig;
}

export const HOME_SECTIONS = [
  { key: 'hero', label: 'Hero (top banner)' },
  { key: 'trust', label: 'Promise strip' },
  { key: 'new', label: 'New arrivals (one row)' },
  { key: 'categories', label: 'Shop by category' },
  { key: 'used', label: 'Secondhand phones (highlighted)' },
  { key: 'sell', label: 'Sell your old phone banner' },
  { key: 'how', label: 'How ordering works' },
  { key: 'visit', label: 'Visit / contact' },
] as const;

export type HomeSectionKey = (typeof HOME_SECTIONS)[number]['key'];

export function homeSectionOrder(value: string): HomeSectionKey[] {
  const valid = new Set<string>(HOME_SECTIONS.map((x) => x.key));
  return [...new Set(value.split(',').map((x) => x.trim()))].filter((x): x is HomeSectionKey => valid.has(x));
}

export const DEFAULT_SETTINGS: ShopSettings = {
  shopName: 'Gaighat Mobile House',
  tagline: 'Genuine phones, honest prices, delivered the same day in Gaighat.',
  taglineNe: 'सक्कली मोबाइल, उचित मूल्य — गाईघाटमा सोही दिन डेलिभरी',
  announcement: 'Same-day delivery in Gaighat · Check the phone before you pay · Sell or exchange your old phone',
  // Placeholders — change in Admin → Settings before launch.
  phone: '9800000000',
  whatsapp: '9779800000000',
  viber: '9779800000000',
  address: 'Main Road, Gaighat, Udayapur',
  addressNe: 'मूल सडक, गाईघाट, उदयपुर',
  mapUrl: 'https://maps.google.com/?q=Gaighat,+Udayapur,+Nepal',
  hours: 'Every day, 9am – 8pm',
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  esewaId: '',
  esewaQrUrl: '',
  khaltiId: '',
  khaltiQrUrl: '',
  exchangePolicy: [
    'Check the phone in front of the delivery person before you pay.',
    'Factory fault within 7 days? We replace it or refund you in full.',
    'Return accepted within 3 days if the seal is unopened.',
    'Physical or water damage is not covered.',
  ].join('\n'),
  warrantyPolicy: [
    'New phones: official brand warranty with the bill (usually 1 year).',
    'Refurbished phones: 3 months shop warranty.',
    'Used phones: 7 days checking warranty — test everything at home.',
    'Bring the phone and bill to the shop for any warranty claim.',
  ].join('\n'),
  sellPolicy: [
    'Tell us about your phone — it takes 1 minute.',
    'We reply on WhatsApp with a price, usually within a few hours.',
    'Agree, and we check the phone at your home or the shop, then pay cash or eSewa on the spot.',
    'Exchanging? The price goes straight off your new phone.',
    'Please bring the bill or box if you have them, and remove your Google / iCloud account.',
  ].join('\n'),
  newArrivalDays: 30,
  freeDeliveryAbove: 0,
  heroImage: '',

  homeSections: HOME_SECTIONS.map((x) => x.key).join(','),
  heroEyebrow: 'Gaighat · Udayapur',
  heroTitle: 'The phone you want,',
  heroTitleItalic: 'in your hand today.',
  heroPrimaryCta: 'Shop phones',
  trustItems: [
    '100% genuine | सक्कली सामान',
    'Same-day delivery | सोही दिन डेलिभरी',
    'Check before you pay | हेरेर मात्र तिर्नुहोस्',
    'Sell & exchange | पुरानो फोन साट्नुहोस्',
  ].join('\n'),
  sellTitle: 'Sell or exchange your old phone',
  sellText: 'Get a fair cash offer on WhatsApp, or put it toward a new one',
  sellTextNe: 'पुरानो फोन बेच्नुहोस् वा साट्नुहोस्',
  usedEyebrow: 'Checked · graded · with warranty',
  usedTitle: 'Secondhand phones',
  usedTitleNe: 'सेकेन्ड ह्यान्ड फोन',
  newEyebrow: 'Just arrived',
  newTitle: 'New Arrivals',
  newTitleNe: 'नयाँ आगमन',
  categoriesEyebrow: 'Browse',
  categoriesTitle: 'Shop by brand',
  howEyebrow: 'Simple & personal',
  howTitle: 'How buying works',
  howSteps: [
    'Choose | Pick your phone, storage and colour, then order here or on WhatsApp / Viber. | मन परेको फोन छान्नुहोस्',
    'We deliver today | We bring it to your door — same day in Gaighat. | आजै घरमा डेलिभरी',
    'Check, then pay | Switch it on, check everything, then pay cash or eSewa / Khalti. | हेरेर मात्र तिर्नुहोस्',
  ].join('\n'),
  visitEyebrow: 'Find us',
  visitTitle: 'Visit the shop',

  popup: DEFAULT_POPUP,
};

/** "a | b | c" lines → string arrays (empty lines dropped). */
export function splitLines(text: string): string[][] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split('|').map((p) => p.trim()));
}

/** Shop settings, merged over defaults. Cached per request. */
export const getSettings = cache(async (): Promise<ShopSettings> => {
  const [row] = await db.select().from(settingsTable).where(eq(settingsTable.id, 1));
  return { ...DEFAULT_SETTINGS, ...((row?.data ?? {}) as Partial<ShopSettings>) };
});

export function policyLines(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

export function whatsappLink(number: string, text?: string) {
  const n = number.replace(/\D/g, '');
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

// Viber can't pre-fill a message in a specific chat, so the product page
// copies the message to the clipboard before opening the chat.
export function viberLink(number: string) {
  return `viber://chat?number=%2B${number.replace(/\D/g, '')}`;
}

export function telLink(number: string) {
  return `tel:${number.replace(/[^\d+]/g, '')}`;
}
