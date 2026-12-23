import type { Category, Product, Variant } from '@/lib/db/schema';
import { fromPaisa } from '@/lib/utils';
import { CAMERA_OPTIONS, CONDITION_LABEL, GRADES, KIND_OPTIONS, SCREEN_OPTIONS, normalizeLook, type PhoneLookFull } from '@/lib/phone';
import { F, Card, inputCls } from '@/components/admin/form';
import { SubmitButton } from '@/components/admin/ui';
import { ImageUploader } from './image-uploader';
import { VariantEditor } from './variant-editor';
import { saveProduct } from './actions';

const SPECS_PLACEHOLDER = `Display | 6.7" AMOLED, 120 Hz
Processor | Snapdragon 7 Gen 3
RAM / Storage | 8GB / 256GB
Camera | 50 MP main + 8 MP wide · 16 MP selfie
Battery | 5000 mAh · 45W charging
Network | 5G · Dual SIM`;

export function ProductForm({
  product,
  variants = [],
  categories,
}: {
  product?: Product;
  variants?: Variant[];
  categories: Category[];
}) {
  const specsText = (product?.specs ?? []).map((x) => `${x.label} | ${x.value}`).join('\n');
  const look = normalizeLook(product?.look as PhoneLookFull | null);

  return (
    <form action={saveProduct.bind(null, product?.id ?? null)} className="space-y-4">
      <Card title="Photos">
        <ImageUploader name="images" initial={product?.images ?? []} />
      </Card>

      <Card title="Details">
        <div className="grid gap-3 sm:grid-cols-2">
          <F label="Name" className="sm:col-span-2">
            <input name="name" required defaultValue={product?.name} placeholder="e.g. Samsung Galaxy A55 5G" className={inputCls} />
          </F>
          <F label="Nepali name (optional)">
            <input name="nameNe" lang="ne" defaultValue={product?.nameNe ?? ''} placeholder="सामसुङ ग्यालेक्सी A55" className={inputCls} />
          </F>
          <F label="Brand" hint="Used for the brand filter, e.g. Samsung.">
            <input name="brand" defaultValue={product?.brand ?? ''} placeholder="Samsung" className={inputCls} list="brand-list" />
            <datalist id="brand-list">
              {['Apple', 'Samsung', 'Xiaomi', 'Redmi', 'POCO', 'Vivo', 'Oppo', 'Realme', 'OnePlus', 'Honor', 'Infinix', 'Tecno', 'Nokia'].map((b) => (
                <option key={b} value={b} />
              ))}
            </datalist>
          </F>
          <F label="Main category" hint="Used for the link trail and “You may also like”.">
            <select name="categoryId" defaultValue={product?.categoryId ?? ''} className={inputCls}>
              <option value="">—</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </F>
          <fieldset className="sm:col-span-2">
            <legend className="mb-1.5 text-sm font-medium">Also show in</legend>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <label key={c.id} className="flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm has-[:checked]:border-foreground has-[:checked]:bg-foreground has-[:checked]:text-background">
                  <input type="checkbox" name="extraCategoryIds" value={c.id} defaultChecked={product?.extraCategoryIds.includes(c.id)} className="sr-only" />
                  {c.name}
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Tick every other category where customers should find it, e.g. a Samsung A15 in both “Samsung” and “Budget phones”.
            </p>
          </fieldset>
          <F label="Price (Rs)">
            <input name="price" type="number" inputMode="numeric" min={1} required defaultValue={product ? fromPaisa(product.price) : ''} className={inputCls} />
          </F>
          <F label="Was price (Rs, optional)" hint="Shows as crossed out — for sales.">
            <input name="compareAtPrice" type="number" inputMode="numeric" min={0} defaultValue={product?.compareAtPrice ? fromPaisa(product.compareAtPrice) : ''} className={inputCls} />
          </F>
          <F label="Description" className="sm:col-span-2">
            <textarea name="description" rows={7} defaultValue={product?.description ?? ''} placeholder="What makes it special: camera, battery life, who it suits…" className={`${inputCls} h-auto py-2`} />
          </F>
          <F label="Warranty (optional)">
            <input name="warranty" defaultValue={product?.warranty ?? ''} placeholder="1 year official warranty" className={inputCls} />
          </F>
          <F label="In the box (optional)">
            <input name="inBox" defaultValue={product?.inBox ?? ''} placeholder="Phone, charger, cable, case, bill" className={inputCls} />
          </F>
        </div>
      </Card>

      <Card title="Condition">
        <div className="grid gap-3 sm:grid-cols-3">
          <F label="Condition">
            <select name="condition" defaultValue={product?.condition ?? 'new'} className={inputCls}>
              {Object.entries(CONDITION_LABEL).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </F>
          <F label="Grade (used / refurbished)">
            <select name="grade" defaultValue={product?.grade ?? ''} className={inputCls}>
              <option value="">—</option>
              {GRADES.map((g) => (
                <option key={g.key} value={g.key}>{g.label}</option>
              ))}
            </select>
          </F>
          <F label="Battery health % (used)">
            <input name="batteryHealth" type="number" inputMode="numeric" min={1} max={100} defaultValue={product?.batteryHealth ?? ''} className={inputCls} />
          </F>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Grade and battery are ignored for brand-new phones.</p>
      </Card>

      <Card title="Specifications">
        <textarea
          name="specs"
          rows={7}
          defaultValue={specsText}
          placeholder={SPECS_PLACEHOLDER}
          className={`${inputCls} h-auto py-2 font-mono text-sm`}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          One line each: <span className="font-mono">Name | Value</span>. Lines starting with Display, Processor, RAM, Storage, Camera or Battery also show as quick facts under the price.
        </p>
      </Card>

      <Card title="Storage, colours & stock">
        <VariantEditor
          name="variants"
          initial={variants.map((v) => ({
            id: v.id,
            size: v.size,
            color: v.color,
            colorHex: v.colorHex,
            price: v.price != null ? fromPaisa(v.price) : null,
            stock: v.stock,
          }))}
        />
      </Card>

      <Card title="Drawn picture (only when there are no photos)">
        <p className="mb-3 text-xs text-muted-foreground">
          Until you add photos, the shop shows a drawing of the product in its colour. Pick what it looks like.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          <F label="Type">
            <select name="lookKind" defaultValue={look.kind} className={inputCls}>
              {KIND_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
          </F>
          <F label="Back camera">
            <select name="lookCamera" defaultValue={look.camera} className={inputCls}>
              {CAMERA_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
          </F>
          <F label="Front screen">
            <select name="lookScreen" defaultValue={look.screen} className={inputCls}>
              {SCREEN_OPTIONS.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
          </F>
        </div>
      </Card>

      <Card title="Visibility">
        <div className="space-y-3 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="accent-foreground" />
            Show in shop
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isFeatured" defaultChecked={product?.isFeatured ?? false} className="accent-foreground" />
            Featured: show first in the shop and in the home-page banner
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="pinNew" defaultChecked={product?.pinNew ?? false} className="accent-foreground" />
            Keep in New Arrivals (otherwise shown there automatically for the first few weeks)
          </label>
          <F label="Sort order" hint="Lower numbers show first in All Phones.">
            <input name="sortOrder" type="number" defaultValue={product?.sortOrder ?? 0} className={`${inputCls} w-28`} />
          </F>
          {product && (
            <F label="Link (slug)">
              <input name="slug" defaultValue={product.slug} className={inputCls} />
            </F>
          )}
        </div>
      </Card>

      <div className="sticky bottom-0 -mx-3 flex justify-end border-t bg-background/95 px-3 py-3 backdrop-blur sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        <SubmitButton className="w-full sm:w-auto sm:px-8">Save product</SubmitButton>
      </div>
    </form>
  );
}
