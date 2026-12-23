'use client';

import { useSyncExternalStore } from 'react';

const noop = () => () => {};
const read = () => {
  try {
    return localStorage.getItem('ph_src') ?? '';
  } catch {
    return '';
  }
};

/** Hidden form field with where the visitor came from (Facebook, TikTok…), saved on their first visit. */
export function SourceField({ name = 'src' }: { name?: string }) {
  const src = useSyncExternalStore(noop, read, () => '');
  return <input type="hidden" name={name} value={src} />;
}
