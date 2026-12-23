import { cn } from '@/lib/utils';

// The brand mark is drawn in SVG (no image download): a midnight-navy seal
// with a fine gold ring and a phone in the middle. src/app/icon.svg is the
// same drawing, used as the browser-tab icon.

/** Round seal. Decorative: pair it with the shop name. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn('h-10 w-10 shrink-0', className)}>
      <defs>
        <linearGradient id="lm-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1d79a" />
          <stop offset="0.5" stopColor="#c9a24f" />
          <stop offset="1" stopColor="#8f6a24" />
        </linearGradient>
        <radialGradient id="lm-navy" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#26314d" />
          <stop offset="1" stopColor="#0b1020" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill="url(#lm-navy)" />
      <circle cx="32" cy="32" r="27.5" fill="none" stroke="url(#lm-gold)" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="25.4" fill="none" stroke="url(#lm-gold)" strokeWidth="0.5" opacity="0.6" />
      <rect x="23" y="14.5" width="18" height="35" rx="4.2" fill="none" stroke="url(#lm-gold)" strokeWidth="2" />
      <rect x="29" y="17.6" width="6" height="1.6" rx="0.8" fill="url(#lm-gold)" />
      <path d="M27 40.5 h10" stroke="url(#lm-gold)" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      <path
        d="M32 25.5 l1.6 3.4 3.7 .5 -2.7 2.6 .7 3.7 -3.3 -1.8 -3.3 1.8 .7 -3.7 -2.7 -2.6 3.7 -.5 z"
        fill="url(#lm-gold)"
      />
    </svg>
  );
}

/** Nepal's flag, drawn small (flag emoji don't show on Windows). */
export function NepalFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 23 30" aria-hidden="true" className={cn('h-3 w-auto shrink-0', className)}>
      <path d="M0 0 L22.5 13.6 H8.4 L22.5 30 H0 Z" fill="#003893" />
      <path d="M1.5 2.7 L17.4 12.3 H5.3 L19.3 28.5 H1.5 Z" fill="#DC143C" />
      <path d="M3.6 6.6 a2.9 2.9 0 0 0 5.6 0 a2.9 2.3 0 0 1 -5.6 0 Z" fill="#fff" />
      <polygon
        points="6.40,8.30 6.80,8.95 7.55,8.80 7.40,9.50 8.05,9.90 7.40,10.30 7.55,11.00 6.80,10.85 6.40,11.50 6.00,10.85 5.25,11.00 5.40,10.30 4.75,9.90 5.40,9.50 5.25,8.80 6.00,8.95"
        fill="#fff"
      />
      <polygon
        points="6.60,18.00 7.14,19.37 8.30,18.46 8.08,19.92 9.54,19.70 8.63,20.86 10.00,21.40 8.63,21.94 9.54,23.10 8.08,22.88 8.30,24.34 7.14,23.43 6.60,24.80 6.06,23.43 4.90,24.34 5.12,22.88 3.66,23.10 4.57,21.94 3.20,21.40 4.57,20.86 3.66,19.70 5.12,19.92 4.90,18.46 6.06,19.37"
        fill="#fff"
      />
    </svg>
  );
}

/** Seal + shop name, for the header and footer. The small line under the
 *  name shows Nepal's flag with `sub` (pass null to hide it). */
export function Logo({
  name,
  sub = 'Gaighat · Udayapur',
  className,
  size = 'md',
  light = false,
}: {
  name: string;
  sub?: string | null;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark className={size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-9 w-9' : 'h-11 w-11 sm:h-12 sm:w-12'} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-serif font-semibold tracking-[0.01em]',
            light ? 'text-background' : 'text-brand',
            size === 'lg' ? 'text-[30px]' : size === 'sm' ? 'text-lg' : 'text-[22px] sm:text-[28px]'
          )}
        >
          {name}
        </span>
        {sub && (
          <span
            className={cn(
              'mt-1.5 flex items-center gap-1.5 text-[9px] uppercase tracking-[0.28em]',
              light ? 'text-gold' : 'text-accent'
            )}
          >
            <NepalFlag className="h-3" />
            {sub}
          </span>
        )}
      </span>
    </span>
  );
}
