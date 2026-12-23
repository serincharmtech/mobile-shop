// Phone-specific labels and drawing helpers. Client-safe: no database imports,
// so the drawn phone pictures and the admin editors share it.
import type { Condition, PhoneLook } from '@/lib/db/schema';

export type { Condition, PhoneLook };
export type LookKind = NonNullable<PhoneLookFull['kind']>;

/** Stored in products.look (kept as its own name for readability). */
export type PhoneLookFull = PhoneLook;

export const CONDITION_LABEL: Record<Condition, string> = {
  new: 'Brand new',
  refurbished: 'Refurbished',
  used: 'Used',
};

export const CONDITION_LABEL_NE: Record<Condition, string> = {
  new: 'नयाँ',
  refurbished: 'मर्मत गरिएको',
  used: 'पुरानो',
};

/** Grades for used / refurbished phones, best first. */
export const GRADES = [
  { key: 'A+', label: 'A+ · Like new', hint: 'No visible marks' },
  { key: 'A', label: 'A · Excellent', hint: 'Tiny marks you have to look for' },
  { key: 'B', label: 'B · Good', hint: 'Visible scratches, works perfectly' },
  { key: 'C', label: 'C · Fair', hint: 'Heavy wear, works perfectly' },
] as const;

export function gradeLabel(grade: string | null | undefined) {
  return GRADES.find((g) => g.key === grade)?.label ?? grade ?? '';
}

export const CAMERA_OPTIONS: { key: PhoneLook['camera']; label: string }[] = [
  { key: 'triple', label: 'Square, 3 lenses (iPhone Pro style)' },
  { key: 'dual', label: 'Square, 2 lenses (diagonal)' },
  { key: 'pill', label: 'Separate lenses down the side' },
  { key: 'quad', label: 'Square, 4 lenses' },
  { key: 'ring', label: 'Big round module' },
  { key: 'single', label: 'One lens' },
];

export const SCREEN_OPTIONS: { key: PhoneLook['screen']; label: string }[] = [
  { key: 'punch', label: 'Hole-punch camera' },
  { key: 'island', label: 'Pill-shaped cut-out' },
  { key: 'notch', label: 'Notch' },
  { key: 'bezel', label: 'Plain bezel (tablets, old phones)' },
];

export const KIND_OPTIONS: { key: LookKind; label: string }[] = [
  { key: 'phone', label: 'Phone' },
  { key: 'tablet', label: 'Tablet' },
  { key: 'earbuds', label: 'Earbuds' },
  { key: 'charger', label: 'Charger' },
  { key: 'powerbank', label: 'Power bank' },
];

export const DEFAULT_LOOK: Required<PhoneLookFull> = { kind: 'phone', camera: 'triple', screen: 'punch', ratio: 0.47 };

export function normalizeLook(look: PhoneLookFull | null | undefined): Required<PhoneLookFull> {
  const kind = KIND_OPTIONS.some((k) => k.key === look?.kind) ? look!.kind! : 'phone';
  const ratio = Number(look?.ratio);
  return {
    kind,
    camera: CAMERA_OPTIONS.some((c) => c.key === look?.camera) ? look!.camera : DEFAULT_LOOK.camera,
    screen: SCREEN_OPTIONS.some((c) => c.key === look?.screen) ? look!.screen : kind === 'tablet' ? 'bezel' : 'punch',
    ratio: ratio >= 0.3 && ratio <= 0.9 ? ratio : kind === 'tablet' ? 0.68 : DEFAULT_LOOK.ratio,
  };
}


// ─── Colour maths (hex in, hex out) ─────────────────────────────────────────

function parse(hex: string): [number, number, number] {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  if (!/^[0-9a-f]{6}$/i.test(h)) return [120, 124, 134];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

const hex2 = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0');

/** amount > 0 mixes toward white, < 0 toward black. */
export function shade(hex: string, amount: number): string {
  const [r, g, b] = parse(hex);
  const t = amount < 0 ? 0 : 255;
  const a = Math.abs(amount);
  return `#${hex2(r + (t - r) * a)}${hex2(g + (t - g) * a)}${hex2(b + (t - b) * a)}`;
}

/** 0 (black) … 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = parse(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export const DEFAULT_BODY = '#2b3245';

