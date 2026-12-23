'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createSellRequest } from '@/lib/sell';
import { orderSourceEnum } from '@/lib/db/schema';

type Source = (typeof orderSourceEnum.enumValues)[number];

export async function submitSellRequest(formData: FormData) {
  // Honeypot: real visitors never see or fill this field.
  if (formData.get('website')) redirect('/sell');
  const str = (k: string) => String(formData.get(k) ?? '').trim();
  const src = str('src');
  const res = await createSellRequest({
    customerName: str('customerName'),
    phone: str('phone'),
    area: str('area'),
    brand: str('brand') as never,
    model: str('model'),
    storage: (str('storage') || null) as never,
    ageMonths: str('ageMonths'),
    screen: (str('screen') || 'perfect') as 'perfect',
    body: (str('body') || 'perfect') as 'perfect',
    works: str('works') !== 'no',
    battery: str('battery'),
    box: formData.get('box') === 'on',
    bill: formData.get('bill') === 'on',
    expectedPrice: str('expectedPrice'),
    wantsExchange: formData.get('wantsExchange') === 'on',
    notes: str('notes'),
    source: (orderSourceEnum.enumValues as readonly string[]).includes(src) ? (src as Source) : null,
  });
  if (!res.ok) redirect(`/sell?err=${encodeURIComponent(res.error)}#form`);
  revalidatePath('/admin', 'layout');
  redirect(`/sell/thanks?ref=${encodeURIComponent(res.ref)}`);
}
