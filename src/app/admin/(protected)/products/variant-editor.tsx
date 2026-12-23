'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

export interface VariantRow {
  id?: string;
  size: string;
  color: string;
  colorHex: string | null;
  /** Rupees for this storage option; null = the product price. */
  price: number | null;
  stock: number;
}

// `size` holds the storage option, e.g. "8/256GB" (see schema.ts).
const SIZE_PRESETS: Record<string, string[]> = {
  '128 / 256GB': ['128GB', '256GB'],
  '8/128 · 8/256GB': ['8/128GB', '8/256GB'],
  '6/128 · 8/128 · 8/256': ['6/128GB', '8/128GB', '8/256GB'],
  '256 / 512GB / 1TB': ['256GB', '512GB', '1TB'],
  'One option': [],
};

const key = (size: string, color: string) => `${size}\u0000${color}`;

export function VariantEditor({ name, initial }: { name: string; initial: VariantRow[] }) {
  const [sizes, setSizes] = useState<string[]>(() => [...new Set(initial.map((v) => v.size).filter(Boolean))]);
  const [colors, setColors] = useState<{ name: string; hex: string }[]>(() => {
    const m = new Map<string, string>();
    for (const v of initial) if (v.color && !m.has(v.color)) m.set(v.color, v.colorHex || '#888888');
    return [...m].map(([name, hex]) => ({ name, hex }));
  });
  const [cells, setCells] = useState<Record<string, { id?: string; stock: number }>>(() =>
    Object.fromEntries(initial.map((v) => [key(v.size, v.color), { id: v.id, stock: v.stock }]))
  );
  const [sizeText, setSizeText] = useState('');
  // One price per storage option (same for every colour). '' = product price.
  const [prices, setPrices] = useState<Record<string, string>>(() =>
    Object.fromEntries(initial.filter((v) => v.price != null).map((v) => [v.size, String(v.price)]))
  );

  const sizeList = sizes.length ? sizes : [''];
  const colorList = colors.length ? colors : [{ name: '', hex: '' }];

  const rows: VariantRow[] = colorList.flatMap((c) =>
    sizeList.map((s) => {
      const cell = cells[key(s, c.name)];
      const price = prices[s] ? Number(prices[s]) : null;
      return { id: cell?.id, size: s, color: c.name, colorHex: c.name ? c.hex : null, price: s ? price : null, stock: cell?.stock ?? 0 };
    })
  );

  const total = rows.reduce((s, r) => s + r.stock, 0);

  function addSizes(list: string[]) {
    setSizes((prev) => [...prev, ...list.map((x) => x.trim()).filter((x) => x && !prev.includes(x))]);
  }

  return (
    <div className="space-y-4">
      <input type="hidden" name={name} value={JSON.stringify(rows)} />

      {/* Sizes */}
      <div>
        <p className="mb-1.5 text-sm font-medium">Storage options <span className="font-normal text-muted-foreground">(RAM / storage)</span></p>
        <div className="flex flex-wrap gap-1.5">
          {sizes.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-sm border bg-secondary px-2 py-1 text-sm">
              {s}
              <button type="button" onClick={() => setSizes(sizes.filter((x) => x !== s))} aria-label={`Remove ${s}`}>
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          {sizes.length === 0 && <span className="py-1 text-sm text-muted-foreground">One option only</span>}
        </div>
        <div className="mt-2 flex gap-2">
          <input
            value={sizeText}
            onChange={(e) => setSizeText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSizes(sizeText.split(','));
                setSizeText('');
              }
            }}
            placeholder="Add e.g. 8/256GB (comma for many)"
            className="h-9 flex-1 rounded-sm border border-input bg-card px-3 text-sm"
          />
          <button
            type="button"
            onClick={() => {
              addSizes(sizeText.split(','));
              setSizeText('');
            }}
            className="rounded-sm border bg-card px-3 text-sm"
          >
            Add
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {Object.entries(SIZE_PRESETS).map(([label, list]) => (
            <button key={label} type="button" onClick={() => setSizes(list)} className="rounded-sm bg-muted px-2 py-1 text-xs">
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Colours */}
      <div>
        <p className="mb-1.5 text-sm font-medium">Colours</p>
        <div className="space-y-1.5">
          {colors.map((c, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                type="color"
                value={c.hex}
                onChange={(e) => setColors(colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))}
                className="h-9 w-10 rounded-sm border bg-card p-0.5"
                aria-label="Colour swatch"
              />
              <input
                value={c.name}
                onChange={(e) => {
                  const nameNew = e.target.value;
                  // Carry stock over to the renamed colour.
                  setCells((prev) => {
                    const next = { ...prev };
                    for (const s of sizeList) {
                      const k = key(s, c.name);
                      if (next[k]) {
                        next[key(s, nameNew)] = next[k];
                        delete next[k];
                      }
                    }
                    return next;
                  });
                  setColors(colors.map((x, j) => (j === i ? { ...x, name: nameNew } : x)));
                }}
                placeholder="e.g. Titanium Black"
                className="h-9 flex-1 rounded-sm border border-input bg-card px-3 text-sm"
              />
              <button type="button" onClick={() => setColors(colors.filter((_, j) => j !== i))} className="p-1 text-muted-foreground" aria-label="Remove colour">
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          {colors.length === 0 && <p className="text-sm text-muted-foreground">Single colour</p>}
        </div>
        <button
          type="button"
          onClick={() => setColors([...colors, { name: '', hex: '#888888' }])}
          className="mt-2 inline-flex items-center gap-1 text-sm"
        >
          <Plus className="h-4 w-4" /> Add colour
        </button>
      </div>

      {/* Stock grid */}
      <div>
        <p className="mb-1.5 text-sm font-medium">
          Stock <span className="font-normal text-muted-foreground">· {total} in stock</span>
        </p>
        <div className="overflow-x-auto rounded-sm border">
          <table className="w-full text-sm">
            <thead className="bg-secondary">
              <tr>
                <th className="px-2 py-2 text-left font-medium">{colors.length ? 'Colour' : ''}</th>
                {sizeList.map((s) => (
                  <th key={s} className="px-1 py-2 text-center font-medium">{s || 'Qty'}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {colorList.map((c) => (
                <tr key={c.name} className="border-t">
                  <td className="whitespace-nowrap px-2 py-1.5">
                    {c.name ? (
                      <span className="flex items-center gap-1.5">
                        <span className="h-3 w-3 rounded-full border" style={{ background: c.hex }} />
                        {c.name}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  {sizeList.map((s) => {
                    const k = key(s, c.name);
                    return (
                      <td key={s} className="px-1 py-1.5 text-center">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          value={cells[k]?.stock ?? 0}
                          onChange={(e) =>
                            setCells({ ...cells, [k]: { ...cells[k], stock: Math.max(0, Number(e.target.value) || 0) } })
                          }
                          className="h-9 w-14 rounded-sm border border-input bg-card text-center"
                          aria-label={`Stock ${c.name} ${s}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
              {sizes.length > 0 && (
                <tr className="border-t bg-secondary/50">
                  <td className="whitespace-nowrap px-2 py-1.5 text-xs font-medium">Price (Rs)</td>
                  {sizeList.map((s) => (
                    <td key={s} className="px-1 py-1.5 text-center">
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        value={prices[s] ?? ''}
                        placeholder="same"
                        onChange={(e) => setPrices({ ...prices, [s]: e.target.value })}
                        className="h-9 w-20 rounded-sm border border-input bg-card text-center text-xs"
                        aria-label={`Price for ${s}`}
                      />
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {sizes.length > 0 && (
          <p className="mt-1.5 text-xs text-muted-foreground">
            Leave a price empty to use the main price. Bigger storage usually costs more — the shop shows “From” the lowest price.
          </p>
        )}
      </div>
    </div>
  );
}
