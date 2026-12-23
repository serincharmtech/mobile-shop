'use client';

import { useState } from 'react';
import type { Category } from '@/lib/db/schema';

/** "Tick all" plus the bulk-action menu above the products list. */
export function BulkBar({ categories, total }: { categories: Pick<Category, 'id' | 'name'>[]; total: number }) {
  const [count, setCount] = useState(0);
  const [op, setOp] = useState('');
  const boxes = (el: HTMLElement) => [...(el.closest('form')?.querySelectorAll<HTMLInputElement>('input[name="ids"]') ?? [])];
  return (
    <div
      className="sticky top-[92px] z-10 flex flex-wrap items-center gap-2 border-b bg-card px-3 py-2.5 text-sm"
      // Count ticks anywhere in the list.
      ref={(el) => {
        const form = el?.closest('form');
        if (form && !form.dataset.bulk) {
          form.dataset.bulk = '1';
          form.addEventListener('change', () => setCount(boxes(el!).filter((b) => b.checked).length));
        }
      }}
    >
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          aria-label="Tick all"
          className="h-4 w-4 accent-foreground"
          onChange={(e) => {
            boxes(e.currentTarget).forEach((b) => (b.checked = e.currentTarget.checked));
            setCount(e.currentTarget.checked ? total : 0);
          }}
        />
        <span className="text-muted-foreground">{count ? `${count} ticked` : 'Tick all'}</span>
      </label>
      <select name="op" value={op} onChange={(e) => setOp(e.target.value)} className="ml-auto h-9 rounded-sm border bg-background px-2 text-sm">
        <option value="">With ticked…</option>
        <option value="show">Show in shop</option>
        <option value="hide">Hide from shop</option>
        <option value="feature">Mark featured</option>
        <option value="unfeature">Remove featured</option>
        <optgroup label="Move to category (main)">
          {categories.map((c) => (
            <option key={c.id} value={`move:${c.id}`}>{c.name}</option>
          ))}
        </optgroup>
        <optgroup label="Also show in">
          {categories.map((c) => (
            <option key={c.id} value={`add:${c.id}`}>+ {c.name}</option>
          ))}
        </optgroup>
        <optgroup label="Take out of category">
          {categories.map((c) => (
            <option key={c.id} value={`remove:${c.id}`}>− {c.name}</option>
          ))}
        </optgroup>
        <option value="delete">Delete…</option>
      </select>
      <button
        type="submit"
        disabled={!count || !op}
        onClick={(e) => {
          if (op === 'delete' && !confirm(`Delete ${count} product(s)? This cannot be undone.`)) e.preventDefault();
        }}
        className="h-9 rounded-sm bg-foreground px-4 text-sm text-background disabled:opacity-40"
      >
        Apply
      </button>
    </div>
  );
}
