import { useState, type FormEvent } from 'react';
import { SelectField, TextField } from '../common/Field';
import { CATEGORIES } from '../../data/products';
import type { Product, ProductCategory } from '../../types';
import { cx } from '../../utils/format';
import { Switch } from './AdminUI';

/** Library of bundled photography an admin can assign without an upload backend. */
export const IMAGE_LIBRARY = [
  'assam-1', 'assam-2', 'masala-1', 'masala-2', 'elaichi-1', 'elaichi-2', 'ginger-1', 'ginger-2',
  'darjeeling-1', 'darjeeling-2', 'green-1', 'green-2', 'lemon-1', 'lemon-2', 'kadak-1', 'kadak-2',
  'blend-jars', 'blend-spices', 'blend-aroma', 'blend-fresh', 'intro-a', 'intro-b', 'hero-leaf',
].map((n) => `/images/${n}.jpg`);

export type ProductDraft = Omit<Product, 'id' | 'slug' | 'createdAt'>;

export const emptyDraft = (): ProductDraft => ({
  name: '',
  tagline: '',
  description: '',
  story: '',
  price: 199,
  weight: '250 g',
  category: 'Black Tea',
  rating: 4.5,
  reviews: 0,
  image: IMAGE_LIBRARY[0],
  imageAlt: '',
  hoverImage: IMAGE_LIBRARY[1],
  badge: '',
  available: true,
  bestseller: false,
  origin: 'India',
  notes: [],
  ingredients: [],
  brewing: { water: '95°C · 200 ml', time: '4 minutes', serve: 'With milk or black' },
  profile: [
    { label: 'Strength', value: 3 },
    { label: 'Body', value: 3 },
    { label: 'Spice', value: 2 },
    { label: 'Aroma', value: 3 },
  ],
});

export function ProductForm({ initial, onSubmit, onCancel, submitLabel }: { initial: ProductDraft; onSubmit: (d: ProductDraft) => void; onCancel: () => void; submitLabel: string }) {
  const [d, setD] = useState<ProductDraft>(initial);
  const [notes, setNotes] = useState(initial.notes.join(', '));
  const [ingredients, setIngredients] = useState(initial.ingredients.join(', '));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [picking, setPicking] = useState<'image' | 'hoverImage' | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (d.name.trim().length < 3) er.name = 'Name must be at least 3 characters';
    if (!(d.price > 0)) er.price = 'Enter a price greater than 0';
    if (!d.tagline.trim()) er.tagline = 'Add a short tagline';
    setErrors(er);
    if (Object.keys(er).length) return;
    const split = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
    onSubmit({
      ...d,
      name: d.name.trim(),
      description: d.description.trim() || d.tagline.trim(),
      story: d.story.trim() || d.description.trim() || d.tagline.trim(),
      imageAlt: d.imageAlt.trim() || d.name.trim(),
      badge: d.badge?.trim() || undefined,
      notes: split(notes),
      ingredients: split(ingredients),
    });
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {(['image', 'hoverImage'] as const).map((k) => (
          <div key={k}>
            <p className="field-label">{k === 'image' ? 'Primary image' : 'Hover image'}</p>
            <button type="button" onClick={() => setPicking(picking === k ? null : k)} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-line">
              <img src={d[k]} alt="" className="h-full w-full object-cover transition group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 bg-forest-deep/70 py-1.5 text-center text-xs text-ivory">Change</span>
            </button>
          </div>
        ))}
      </div>
      {picking && (
        <div className="grid grid-cols-6 gap-2 rounded-xl bg-cream/60 p-3">
          {IMAGE_LIBRARY.map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => {
                setD({ ...d, [picking]: src });
                setPicking(null);
              }}
              className={cx('aspect-square overflow-hidden rounded-lg ring-2 transition', d[picking] === src ? 'ring-forest' : 'ring-transparent hover:ring-gold')}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField className="sm:col-span-2" label="Product name" required value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} error={errors.name} />
        <TextField label="Price (₹)" type="number" min={1} required value={String(d.price)} onChange={(e) => setD({ ...d, price: Number(e.target.value) })} error={errors.price} />
        <TextField label="Pack size" value={d.weight} onChange={(e) => setD({ ...d, weight: e.target.value })} />
        <SelectField label="Category" value={d.category} onChange={(e) => setD({ ...d, category: e.target.value as ProductCategory })}>
          {CATEGORIES.filter((c) => c !== 'All').map((c) => (
            <option key={c}>{c}</option>
          ))}
        </SelectField>
        <TextField label="Badge" placeholder="e.g. Bestseller" value={d.badge ?? ''} onChange={(e) => setD({ ...d, badge: e.target.value })} />
        <TextField className="sm:col-span-2" label="Tagline" required value={d.tagline} onChange={(e) => setD({ ...d, tagline: e.target.value })} error={errors.tagline} />
        <div className="sm:col-span-2">
          <label className="field-label" htmlFor="pf-desc">
            Description
          </label>
          <textarea id="pf-desc" rows={3} className="field resize-none" value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} />
        </div>
        <TextField label="Tasting notes" hint="Comma separated" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <TextField label="Ingredients" hint="Comma separated" value={ingredients} onChange={(e) => setIngredients(e.target.value)} />
        <TextField className="sm:col-span-2" label="Origin" value={d.origin} onChange={(e) => setD({ ...d, origin: e.target.value })} />
      </div>

      <div className="flex flex-wrap gap-6 rounded-xl bg-cream/50 p-4 text-sm text-forest">
        <label className="flex items-center gap-3">
          <Switch checked={d.available} onChange={(v) => setD({ ...d, available: v })} label="Available for sale" /> Available for sale
        </label>
        <label className="flex items-center gap-3">
          <Switch checked={d.bestseller} onChange={(v) => setD({ ...d, bestseller: v })} label="Feature as best seller" /> Feature as best seller
        </label>
      </div>

      <div className="flex justify-end gap-3 border-t border-line pt-5">
        <button type="button" onClick={onCancel} className="btn btn-ghost text-forest">
          Cancel
        </button>
        <button className="btn btn-primary">{submitLabel}</button>
      </div>
    </form>
  );
}
