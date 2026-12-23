// Plain constants for the sell / trade-in flow — safe in client components.
import type { SellChecks, SellStatus } from '@/lib/db/schema';

export const SELL_STATUS_LABEL: Record<SellStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  offered: 'Offer sent',
  bought: 'Bought',
  rejected: 'Not bought',
};

export const SELL_STATUS_TONE: Record<SellStatus, string> = {
  new: 'bg-amber-100 text-amber-900',
  contacted: 'bg-sky-100 text-sky-900',
  offered: 'bg-violet-100 text-violet-900',
  bought: 'bg-emerald-100 text-emerald-900',
  rejected: 'bg-muted text-muted-foreground',
};

export const SELL_BRANDS = [
  'Apple iPhone',
  'Samsung',
  'Xiaomi / Redmi / POCO',
  'Vivo',
  'Oppo',
  'Realme',
  'OnePlus',
  'Honor',
  'Huawei',
  'Google Pixel',
  'Motorola',
  'Nokia',
  'Infinix / Tecno',
  'Other',
] as const;

export const SELL_STORAGE = ['32GB', '64GB', '128GB', '256GB', '512GB or more', 'Not sure'] as const;

/** Age choices → months (stored as a number for sorting). */
export const SELL_AGE = [
  { months: 3, label: 'Under 6 months' },
  { months: 9, label: '6–12 months' },
  { months: 18, label: '1–2 years' },
  { months: 30, label: '2–3 years' },
  { months: 42, label: 'More than 3 years' },
] as const;

export function ageLabel(months: number | null | undefined) {
  return SELL_AGE.find((a) => a.months === months)?.label ?? (months ? `${months} months` : 'Not given');
}

export const SCREEN_LABEL: Record<SellChecks['screen'], string> = {
  perfect: 'No scratches',
  scratches: 'Light scratches',
  cracked: 'Cracked',
};

export const BODY_LABEL: Record<SellChecks['body'], string> = {
  perfect: 'Like new',
  scratches: 'Scratches',
  dents: 'Dents or cracks',
};
