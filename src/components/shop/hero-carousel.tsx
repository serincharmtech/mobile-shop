'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export interface HeroSlide {
  slug: string;
  name: string;
  src: string;
  srcSet?: string;
  price: string;
}

const EVERY = 5000; // ms each phone stays on screen

/**
 * Home hero: featured phones crossfade every few seconds. The showing photo
 * zooms in slowly while it is up, and a little more on hover. Pauses while
 * the pointer or keyboard focus is on it; stays still with reduced motion.
 */
export function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  // False on the server render, so the first photo also starts unzoomed.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setTimeout(() => setActive((n) => (n + 1) % slides.length), EVERY);
    return () => window.clearTimeout(t);
  }, [active, paused, slides.length]);

  const cur = slides[active];

  return (
    <div
      className="mx-auto w-full max-w-[340px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Link href={`/p/${cur.slug}`} className="group block" aria-label={cur.name}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
          <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:group-hover:scale-100">
            {slides.map((s, n) => {
              const on = n === active;
              const zoomed = on && ready;
              return (
                <img
                  key={s.slug}
                  src={s.src}
                  srcSet={s.srcSet}
                  sizes="340px"
                  alt={on ? s.name : ''}
                  aria-hidden={!on}
                  fetchPriority={n === 0 ? 'high' : 'low'}
                  // Showing: fade in and zoom slowly for the whole turn.
                  // Leaving: fade out, then reset the zoom once it is invisible.
                  className={`absolute inset-0 h-full w-full object-cover motion-reduce:!scale-100 ${
                    on
                      ? `${zoomed ? 'scale-[1.07]' : 'scale-100'} opacity-100 [transition:opacity_1s_ease,transform_6s_linear]`
                      : 'scale-100 opacity-0 [transition:opacity_1s_ease,transform_0s_1s]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </Link>

      <div className="mt-4 flex items-baseline justify-between gap-3 px-1" aria-live="polite">
        <Link href={`/p/${cur.slug}`} className="truncate text-sm text-background/90 hover:text-background">
          {cur.name}
        </Link>
        <span className="shrink-0 text-sm text-gold">{cur.price}</span>
      </div>

      {slides.length > 1 && (
        <div className="mt-2 flex justify-center">
          {slides.map((s, n) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => setActive(n)}
              aria-label={`Show ${s.name}`}
              aria-current={n === active}
              className="group/dot p-1.5"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  n === active ? 'w-6 bg-gold' : 'w-1.5 bg-background/30 group-hover/dot:bg-background/60'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
