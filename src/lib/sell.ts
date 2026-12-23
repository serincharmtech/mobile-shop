import { z } from 'zod';
import { and, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/lib/db';
import { orderSourceEnum, sellRequests, sellStatusEnum, type SellStatus } from '@/lib/db/schema';
import { normalizeNepaliPhone, toPaisa } from '@/lib/utils';
import { SELL_AGE, SELL_BRANDS, SELL_STORAGE } from '@/lib/sell-labels';

const rupees = z.preprocess(
  (v) => (v === '' || v == null ? null : Number(String(v).replace(/[,\s]/g, ''))),
  z.number().int().min(0).max(1_000_000).nullable()
);

export const SellInput = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name').max(80),
  phone: z.string().trim().min(1, 'Please enter your phone number'),
  area: z.string().trim().min(2, 'Please tell us where you live').max(120),
  brand: z.enum(SELL_BRANDS, { message: 'Please choose the brand' }),
  model: z.string().trim().min(2, 'Please enter the model, e.g. iPhone 12 or Galaxy A52').max(80),
  storage: z.enum(SELL_STORAGE).nullable().default(null),
  ageMonths: z.preprocess((v) => (v === '' || v == null ? null : Number(v)), z.number().int().nullable()),
  screen: z.enum(['perfect', 'scratches', 'cracked']),
  body: z.enum(['perfect', 'scratches', 'dents']),
  works: z.boolean(),
  battery: z.preprocess((v) => (v === '' || v == null ? null : Number(v)), z.number().int().min(1).max(100).nullable()),
  box: z.boolean(),
  bill: z.boolean(),
  expectedPrice: rupees,
  wantsExchange: z.boolean(),
  notes: z.string().trim().max(500).default(''),
  source: z.enum(orderSourceEnum.enumValues).nullable().default(null),
});
export type SellInputT = z.input<typeof SellInput>;

function refNumber() {
  const d = new Date();
  const mmdd = `${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `SR-${mmdd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export async function createSellRequest(
  raw: SellInputT
): Promise<{ ok: true; ref: string } | { ok: false; error: string }> {
  const parsed = SellInput.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const d = parsed.data;
  const phone = normalizeNepaliPhone(d.phone);
  if (!phone) return { ok: false, error: 'Please enter a valid 10-digit mobile number (98…/97…)' };
  const ageMonths = SELL_AGE.some((a) => a.months === d.ageMonths) ? d.ageMonths : null;

  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = refNumber();
    try {
      await db.insert(sellRequests).values({
        refNumber: ref,
        customerName: d.customerName,
        phone,
        area: d.area,
        brand: d.brand,
        model: d.model,
        storage: d.storage,
        ageMonths,
        checks: { screen: d.screen, body: d.body, works: d.works, battery: d.battery, box: d.box, bill: d.bill },
        expectedPrice: d.expectedPrice == null ? null : toPaisa(d.expectedPrice),
        wantsExchange: d.wantsExchange,
        notes: d.notes || null,
        source: d.source,
      });
      return { ok: true, ref };
    } catch (err) {
      if (!String(err).includes('sell_ref_idx') || attempt === 2) {
        console.error('createSellRequest failed', err);
        return { ok: false, error: 'Could not send your request. Please try again or message us on WhatsApp.' };
      }
    }
  }
  return { ok: false, error: 'Could not send your request. Please try again.' };
}

export async function getSellRequestByRef(ref: string) {
  const [row] = await db.select().from(sellRequests).where(eq(sellRequests.refNumber, ref));
  return row;
}

export async function listSellRequests(statuses?: SellStatus[]) {
  return db
    .select()
    .from(sellRequests)
    .where(statuses?.length ? inArray(sellRequests.status, statuses) : undefined)
    .orderBy(desc(sellRequests.createdAt))
    .limit(200);
}

export const SellUpdate = z.object({
  id: z.string().uuid(),
  status: z.enum(sellStatusEnum.enumValues),
  offerPrice: rupees,
  adminNote: z.string().trim().max(1000).default(''),
});

export async function updateSellRequest(raw: z.input<typeof SellUpdate>) {
  const parsed = SellUpdate.safeParse(raw);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0].message };
  const d = parsed.data;
  const updated = await db
    .update(sellRequests)
    .set({
      status: d.status,
      offerPrice: d.offerPrice == null ? null : toPaisa(d.offerPrice),
      adminNote: d.adminNote || null,
      updatedAt: new Date(),
    })
    .where(and(eq(sellRequests.id, d.id)))
    .returning({ id: sellRequests.id });
  return updated.length ? { ok: true as const } : { ok: false as const, error: 'Request not found' };
}
