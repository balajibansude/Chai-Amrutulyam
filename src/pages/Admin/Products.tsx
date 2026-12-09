import { AnimatePresence, motion } from 'motion/react';
import { Check, Package, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, Switch } from '../../components/admin/AdminUI';
import { ProductForm, emptyDraft, type ProductDraft } from '../../components/admin/ProductForm';
import { ConfirmDialog, Modal } from '../../components/common/Modal';
import { useProducts } from '../../hooks/useStore';
import { ui } from '../../hooks/useUI';
import { useAdmin } from '../../layouts/AdminLayout';
import { productService } from '../../services/productService';
import type { Product } from '../../types';
import { productPerformance } from '../../utils/analytics';
import { cx, money } from '../../utils/format';

function PriceCell({ product }: { product: Product }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(product.price));
  const commit = () => {
    const n = Math.round(Number(value));
    if (n > 0 && n !== product.price) {
      productService.save({ ...product, price: n });
      ui.toast({ title: 'Price updated', description: `${product.name} is now ${money(n)}`, tone: 'success' });
    } else setValue(String(product.price));
    setEditing(false);
  };
  if (!editing)
    return (
      <button onClick={() => { setValue(String(product.price)); setEditing(true); }} className="group flex items-center gap-1.5 rounded-lg px-2 py-1 font-semibold tabular-nums transition hover:bg-cream" title="Click to edit price">
        {money(product.price)} <Pencil size={11} className="text-muted opacity-0 transition group-hover:opacity-100" />
      </button>
    );
  return (
    <form onSubmit={(e) => { e.preventDefault(); commit(); }} className="flex items-center gap-1">
      <span className="text-sm text-muted">₹</span>
      <input autoFocus type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Escape' && setEditing(false)} className="w-20 rounded-lg border border-tea px-2 py-1 text-sm outline-none" aria-label={`Price for ${product.name}`} />
      <button className="grid h-7 w-7 place-items-center rounded-lg bg-forest text-ivory" aria-label="Save price">
        <Check size={13} />
      </button>
    </form>
  );
}

export default function Products() {
  const products = useProducts();
  const { orders } = useAdmin();
  const sales = useMemo(() => new Map(productPerformance(orders).map((p) => [p.id, p])), [orders]);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const list = products.filter((p) => !q || `${p.name} ${p.category}`.toLowerCase().includes(q.toLowerCase()));

  const save = (d: ProductDraft) => {
    if (editing) {
      productService.save({ ...editing, ...d });
      ui.toast({ title: 'Product saved', description: d.name, tone: 'success' });
      setEditing(null);
    } else {
      productService.create(d);
      ui.toast({ title: 'Product added', description: `${d.name} is now in the catalogue`, tone: 'success' });
      setCreating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative sm:w-80">
          <span className="sr-only">Search products</span>
          <Search size={15} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="field rounded-full bg-white py-2.5 pl-10 text-sm" />
        </label>
        <button onClick={() => setCreating(true)} className="btn btn-primary py-2.5 text-xs">
          <Plus size={15} /> Add product
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {list.length === 0 ? (
          <EmptyState icon={Package} title="No products found" copy={products.length ? 'Try a different search.' : 'Add your first blend to start selling.'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="table-head border-b border-line bg-cream/40">
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Sold</th>
                  <th>Rating</th>
                  <th>Available</th>
                  <th className="!text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                <AnimatePresence initial={false}>
                  {list.map((p) => (
                    <motion.tr key={p.id} layout exit={{ opacity: 0, x: -20 }} className={cx('table-row transition hover:bg-cream/40', !p.available && 'opacity-60')}>
                      <td>
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt="" className="h-12 w-10 rounded-md object-cover" />
                          <div>
                            <Link to={`/teas/${p.slug}`} target="_blank" className="font-medium text-forest hover:text-tea">
                              {p.name}
                            </Link>
                            <p className="flex items-center gap-1.5 text-xs text-muted">
                              {p.weight}
                              {p.badge && <span className="rounded bg-terracotta/10 px-1.5 text-[10px] text-terracotta">{p.badge}</span>}
                              {p.bestseller && <Star size={10} className="text-gold" fill="currentColor" />}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="text-muted">{p.category}</td>
                      <td>
                        <PriceCell product={p} />
                      </td>
                      <td className="tabular-nums text-muted">{sales.get(p.id)?.quantity ?? 0}</td>
                      <td className="tabular-nums text-muted">{p.rating.toFixed(1)}</td>
                      <td>
                        <Switch
                          checked={p.available}
                          onChange={() => {
                            productService.toggleAvailability(p.id);
                            ui.toast({ title: p.available ? 'Marked unavailable' : 'Back in stock', description: p.name, tone: 'info' });
                          }}
                          label={`Toggle availability for ${p.name}`}
                        />
                      </td>
                      <td>
                        <div className="flex justify-end gap-1">
                          <button onClick={() => setEditing(p)} className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-forest" aria-label={`Edit ${p.name}`}>
                            <Pencil size={15} />
                          </button>
                          <button onClick={() => setDeleting(p)} className="grid h-9 w-9 place-items-center rounded-full text-muted transition hover:bg-terracotta/10 hover:text-terracotta" aria-label={`Delete ${p.name}`}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-xs text-muted">Tip: click a price to edit it inline. Changes apply instantly to the storefront and to items already in shoppers’ bags.</p>

      <Modal open={creating || !!editing} onClose={() => { setCreating(false); setEditing(null); }} title={editing ? 'Edit product' : 'Add a new product'} description={editing ? editing.name : 'New blends appear in the storefront immediately.'} size="lg">
        <ProductForm key={editing?.id ?? 'new'} initial={editing ?? emptyDraft()} onSubmit={save} onCancel={() => { setCreating(false); setEditing(null); }} submitLabel={editing ? 'Save changes' : 'Add product'} />
      </Modal>

      <ConfirmDialog
        open={!!deleting}
        title="Delete product?"
        message={
          <>
            <b className="text-forest">{deleting?.name}</b> will be removed from the catalogue and from any shopping bags. Past orders keep their records. This can’t be undone (except by resetting demo data).
          </>
        }
        confirmLabel="Delete product"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            productService.remove(deleting.id);
            ui.toast({ title: 'Product deleted', description: deleting.name, tone: 'info' });
          }
          setDeleting(null);
        }}
      />
    </div>
  );
}
