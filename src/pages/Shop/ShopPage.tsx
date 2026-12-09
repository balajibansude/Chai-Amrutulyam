import { AnimatePresence, motion } from 'motion/react';
import { Search, SearchX, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EASE } from '../../components/common/Motion';
import { PageHeader } from '../../components/common/PageHeader';
import { ProductCard } from '../../components/product/ProductCard';
import { useProducts } from '../../hooks/useStore';
import { productService } from '../../services/productService';
import { CategoryTabs } from '../Home/Collection';

const SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  rating: 'Highest rated',
} as const;
type SortKey = keyof typeof SORTS;

export default function ShopPage() {
  const products = useProducts();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const category = params.get('category') ?? 'All';
  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);
  const sort = (params.get('sort') as SortKey) in SORTS ? (params.get('sort') as SortKey) : 'featured';

  const setParam = (key: string, value: string, fallback: string) => {
    setParams(
      () => {
        const next = new URLSearchParams(window.location.search);
        if (!value || value === fallback) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true },
    );
  };

  const results = useMemo(() => {
    let list = productService.search(products, q);
    if (category !== 'All') list = list.filter((p) => p.category === category);
    const sorted = [...list];
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sort === 'rating') sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [products, q, category, sort]);

  return (
    <>
      <PageHeader
        eyebrow="Shop the collection"
        title={'Our _Teas_'}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Our Teas' }]}
        intro="Small-batch blends made from honest leaves and real Indian spices. Free delivery on orders over ₹599."
      />

      <section className="shell pb-28">
        <div className="sticky top-[76px] z-20 -mx-5 border-b border-line bg-ivory/90 px-5 py-4 backdrop-blur-xl sm:mx-0 sm:px-0 lg:top-[88px]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <CategoryTabs value={category} onChange={(c) => setParam('category', c, 'All')} layoutId="shop-cats" />
            <div className="flex items-center gap-3">
              <label className="relative flex-1 lg:w-72 lg:flex-none">
                <span className="sr-only">Search teas</span>
                <Search size={16} className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setParam('q', e.target.value, '');
                  }}
                  placeholder="Search teas, spices…"
                  className="field rounded-full py-2.5 pr-10 pl-10 text-sm"
                />
                {q && (
                  <button onClick={() => setParam('q', '', '')} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted hover:text-forest" aria-label="Clear search">
                    <X size={15} />
                  </button>
                )}
              </label>
              <label className="shrink-0">
                <span className="sr-only">Sort products</span>
                <select value={sort} onChange={(e) => setParam('sort', e.target.value, 'featured')} className="field cursor-pointer rounded-full py-2.5 pr-4 pl-4 text-sm">
                  {Object.entries(SORTS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        <p className="mt-8 text-sm text-muted" aria-live="polite">
          Showing <b className="text-forest">{results.length}</b> {results.length === 1 ? 'blend' : 'blends'}
          {q && (
            <>
              {' '}
              for “<span className="text-forest">{q}</span>”
            </>
          )}
        </p>

        <motion.div layout className="mt-10 grid grid-cols-1 gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-x-8">
          <AnimatePresence mode="popLayout">
            {results.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.25 } }}
                transition={{ duration: 0.8, ease: EASE, delay: Math.min(i, 8) * 0.06 }}
              >
                <ProductCard product={p} index={products.indexOf(p)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {results.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-10 max-w-md py-16 text-center">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-cream text-gold">
              <SearchX size={30} strokeWidth={1.4} />
            </span>
            <h2 className="mt-6 text-4xl text-forest">Nothing steeping here</h2>
            <p className="mt-2 text-muted">We couldn’t find a blend that matches. Try a different word, or browse everything.</p>
            <button onClick={() => setParams({}, { replace: true })} className="btn btn-primary mt-8">
              Clear filters
            </button>
          </motion.div>
        )}
      </section>
    </>
  );
}
