'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export interface GalleryPhoto {
  src: string;
  srcSet?: string;
  /** Large version loaded the first time the photo is zoomed. */
  zoomSrc?: string;
  /** Small version for the thumbnail strip. */
  thumb: string;
  alt: string;
}

const ZOOM = 2.3;

/**
 * Product photos: swipe between them (CSS scroll-snap), pick one from the
 * thumbnails, and zoom in. With a mouse the photo zooms while you hover and
 * follows the pointer; on a touch screen a tap zooms in where you tapped,
 * dragging moves around, and another tap zooms out.
 */
export function ProductGallery({ photos }: { photos: GalleryPhoto[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Follow the swipe so the matching thumbnail lights up.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setActive(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
    setActive(i);
  };

  return (
    <div>
      <div className="relative">
        <div ref={track} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
          {photos.map((p, i) => (
            <div key={p.src} className="w-full shrink-0 snap-center">
              <ZoomPane photo={p} priority={i === 0} />
            </div>
          ))}
        </div>
        {photos.length > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 lg:hidden">
            {photos.map((p, i) => (
              <span key={p.src} className={cn('h-1.5 rounded-full bg-foreground/25 transition-all', i === active ? 'w-4 bg-foreground/70' : 'w-1.5')} />
            ))}
          </div>
        )}
      </div>

      {photos.length > 1 && (
        <div className="no-scrollbar mt-3 hidden gap-2 overflow-x-auto lg:flex">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className={cn(
                'h-20 w-16 shrink-0 overflow-hidden rounded-lg border bg-white transition',
                i === active ? 'border-foreground' : 'border-transparent opacity-60 hover:opacity-100'
              )}
            >
              <img src={p.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ZoomPane({ photo, priority }: { photo: GalleryPhoto; priority: boolean }) {
  const [zoom, setZoom] = useState(false);
  const [hiRes, setHiRes] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const touched = useRef(false);

  const at = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100));
    setOrigin(`${x}% ${y}%`);
  };

  return (
    <div
      className={cn(
        'relative aspect-[4/5] select-none overflow-hidden rounded-2xl bg-white',
        zoom ? 'cursor-zoom-out touch-none' : 'cursor-zoom-in'
      )}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          at(e);
          setZoom(true);
          setHiRes(true);
        }
      }}
      onPointerMove={(e) => {
        if (e.pointerType === 'mouse' || zoom) at(e);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') setZoom(false);
      }}
      onPointerDown={(e) => {
        touched.current = e.pointerType !== 'mouse';
      }}
      onClick={(e) => {
        if (!touched.current) return; // mouse zoom is handled by hover
        if (!zoom) at(e as unknown as React.PointerEvent<HTMLDivElement>);
        setZoom((z) => !z);
        setHiRes(true);
      }}
    >
      <img
        src={photo.src}
        srcSet={photo.srcSet}
        sizes="(min-width: 1024px) 50vw, 100vw"
        alt={photo.alt}
        draggable={false}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className="h-full w-full object-contain transition-transform duration-200 ease-out"
        style={{ transform: zoom ? `scale(${ZOOM})` : undefined, transformOrigin: origin }}
      />
      {hiRes && photo.zoomSrc && photo.zoomSrc !== photo.src && (
        <img
          src={photo.zoomSrc}
          alt=""
          aria-hidden
          draggable={false}
          className={cn(
            'pointer-events-none absolute inset-0 h-full w-full object-contain transition-[opacity,transform] duration-200 ease-out',
            zoom ? 'opacity-100' : 'opacity-0'
          )}
          style={{ transform: zoom ? `scale(${ZOOM})` : undefined, transformOrigin: origin }}
        />
      )}
    </div>
  );
}
