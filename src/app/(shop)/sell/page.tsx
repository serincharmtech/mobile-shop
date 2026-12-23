import type { Metadata } from 'next';
import { SourceField } from '@/components/shop/source-field';
import { Banknote, Camera, Home, Repeat2 } from 'lucide-react';
import { getSettings, policyLines } from '@/lib/settings';
import { SELL_AGE, SELL_BRANDS, SELL_STORAGE } from '@/lib/sell-labels';
import { Ne } from '@/components/shop/ne';
import { cn } from '@/lib/utils';
import { submitSellRequest } from './actions';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Sell or exchange your old phone',
  description: 'Get a fair price for your old mobile in Gaighat, Udayapur. Tell us the model and condition — we reply on WhatsApp and pay cash or eSewa.',
};

const ICONS = [Camera, Banknote, Home, Repeat2];

// Fills the hidden "where did you find us" field from what the site remembered.
export default async function SellPage({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const [{ err }, s] = await Promise.all([searchParams, getSettings()]);
  const steps = policyLines(s.sellPolicy);

  return (
    <div>
      <section className="relative overflow-hidden bg-night text-background">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_85%_20%,hsl(40_62%_58%/0.22),transparent_55%)]" />
        <div className="relative mx-auto max-w-5xl px-5 pb-10 pt-10 sm:px-6">
          <p className="eyebrow !text-gold">Sell · Exchange</p>
          <h1 className="mt-2 max-w-xl text-balance text-[40px] leading-[1.05] sm:text-5xl">
            Your old phone is worth <em className="text-gold">more than you think.</em>
          </h1>
          <p className="mt-3 max-w-md text-[15px] text-background/75">
            Tell us about it in one minute. We reply on WhatsApp with a fair price — cash, eSewa, or money off a new phone.
          </p>
          <p lang="ne" className="mt-1 text-sm text-background/60">पुरानो फोन बेच्नुहोस् वा नयाँसँग साट्नुहोस्</p>
          <a href="#form" className="btn btn-accent mt-6 h-12 px-7 text-sm">
            Get my price
          </a>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_1.4fr] lg:gap-10">
        <section className="pt-10">
          <h2 className="text-2xl">How it works</h2>
          <div className="gold-rule mt-3" />
          <ol className="mt-5 space-y-4">
            {steps.map((t, i) => {
              const Icon = ICONS[i] ?? Banknote;
              return (
                <li key={i} className="flex gap-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-night text-gold">
                    <Icon className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                  <p className="pt-1.5 text-sm leading-relaxed">{t}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <form id="form" action={submitSellRequest} className="mt-10 scroll-mt-40 space-y-6 rounded-2xl border bg-card p-5 shadow-soft sm:p-7">
          <div>
            <h2 className="text-2xl">
              About your phone <Ne className="text-sm">फोनको बारेमा</Ne>
            </h2>
            {err && <p className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{err}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Brand">
              <select name="brand" required defaultValue="" className={inputCls}>
                <option value="" disabled>
                  Choose…
                </option>
                {SELL_BRANDS.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
            <Field label="Model">
              <input name="model" required minLength={2} maxLength={80} placeholder="e.g. iPhone 12, Galaxy A52" className={inputCls} />
            </Field>
            <Field label="Storage">
              <select name="storage" defaultValue="" className={inputCls}>
                <option value="">Not sure</option>
                {SELL_STORAGE.filter((x) => x !== 'Not sure').map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="How old is it?">
              <select name="ageMonths" defaultValue="" className={inputCls}>
                <option value="">Not sure</option>
                {SELL_AGE.map((a) => (
                  <option key={a.months} value={a.months}>
                    {a.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Choice
            name="screen"
            label="Screen"
            ne="स्क्रिन"
            options={[
              ['perfect', 'No scratches'],
              ['scratches', 'Light scratches'],
              ['cracked', 'Cracked'],
            ]}
          />
          <Choice
            name="body"
            label="Back & sides"
            options={[
              ['perfect', 'Like new'],
              ['scratches', 'Scratches'],
              ['dents', 'Dents / cracks'],
            ]}
          />
          <Choice
            name="works"
            label="Does everything work?"
            hint="Calls, cameras, speaker, mic, charging, fingerprint / Face ID"
            options={[
              ['yes', 'Yes, all fine'],
              ['no', 'Something has a problem'],
            ]}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Battery health % (optional)" hint="iPhone: Settings → Battery → Battery Health">
              <input name="battery" type="number" inputMode="numeric" min={1} max={100} placeholder="e.g. 86" className={inputCls} />
            </Field>
            <Field label="Price you hope for (Rs, optional)">
              <input name="expectedPrice" type="number" inputMode="numeric" min={0} max={1000000} placeholder="e.g. 35000" className={inputCls} />
            </Field>
          </div>

          <div className="flex flex-wrap gap-2">
            <Check name="box">I have the box</Check>
            <Check name="bill">I have the bill</Check>
          </div>

          <label className="flex cursor-pointer gap-3 rounded-xl border bg-secondary/50 p-4 has-[:checked]:border-night has-[:checked]:bg-night has-[:checked]:text-background">
            <input type="checkbox" name="wantsExchange" className="mt-1 accent-[hsl(var(--gold))]" />
            <span className="text-sm">
              <span className="font-medium">I want to exchange it for a phone from your shop</span>
              <span className="mt-0.5 block opacity-75">The price comes straight off your new phone. Tell us which one in the notes.</span>
            </span>
          </label>

          <Field label="Anything else? (optional)">
            <textarea name="notes" rows={3} maxLength={500} placeholder="e.g. Back glass has a small crack. Want to exchange for Galaxy A55." className={`${inputCls} h-auto py-2`} />
          </Field>

          <div className="border-t pt-5">
            <h3 className="font-serif text-xl">Your details</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input name="customerName" required minLength={2} maxLength={80} autoComplete="name" className={inputCls} />
              </Field>
              <Field label="Mobile / WhatsApp number">
                <input name="phone" required inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" pattern="[+0-9\s\-]{10,16}" className={inputCls} />
              </Field>
              <Field label="Where do you live?" className="sm:col-span-2">
                <input name="area" required minLength={2} maxLength={120} defaultValue="Gaighat" className={inputCls} />
              </Field>
            </div>
          </div>

          {/* Honeypot + source */}
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <SourceField />

          <button type="submit" className="btn btn-dark h-12 w-full text-sm">
            Send — get my price <span lang="ne" className="text-xs opacity-70">मूल्य पठाउनुहोस्</span>
          </button>
          <p className="text-center text-xs text-muted-foreground">
            No obligation. We only use your number to send you the offer.
          </p>
        </form>
      </div>
    </div>
  );
}

const inputCls =
  'flex h-11 w-full rounded-xl border border-input bg-background px-3 text-[15px] focus-visible:border-foreground focus-visible:outline-none';

function Field({ label, hint, className, children }: { label: string; hint?: string; className?: string; children: React.ReactNode }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

function Choice({ name, label, ne, hint, options }: { name: string; label: string; ne?: string; hint?: string; options: [string, string][] }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">
        {label} {ne && <Ne className="text-xs">{ne}</Ne>}
      </legend>
      {hint && <p className="-mt-1 mb-2 text-xs text-muted-foreground">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map(([value, text], i) => (
          <label
            key={value}
            className="cursor-pointer rounded-full border bg-background px-4 py-2 text-sm transition-colors has-[:checked]:border-night has-[:checked]:bg-night has-[:checked]:text-gold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent"
          >
            <input type="radio" name={name} value={value} defaultChecked={i === 0} className="sr-only" />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Check({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-full border bg-background px-4 py-2 text-sm has-[:checked]:border-night has-[:checked]:bg-night has-[:checked]:text-gold">
      <input type="checkbox" name={name} className="accent-[hsl(var(--gold))]" />
      {children}
    </label>
  );
}
