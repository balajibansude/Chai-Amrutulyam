import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EASE, Reveal, SplitWords } from '../../components/common/Motion';
import { ProductCard } from '../../components/product/ProductCard';
import { CATEGORIES } from '../../data/products';
import { useProducts } from '../../hooks/useStore';
import { cx } from '../../utils/format';

export function CategoryTabs({ value, onChange, layoutId = 'cat-pill' }: { value: string; onChange: (c: string) => void; layoutId?: string }) {
  return (
    <LayoutGroup id={layoutId}>
      <div className="scrollbar-none -mx-5 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="tablist" aria-label="Filter by category">
        {CATEGORIES.map((c) => {
          const active = value === c;
          return (
            <button
              key={c}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(c)}
              className={cx('relative shrink-0 rounded-full px-5 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-300', active ? 'text-ivory' : 'text-forest hover:text-tea')}
            >
              {active && <motion.span layoutId="pill" className="absolute inset-0 rounded-full bg-forest" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span className="relative">{c}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

export function Collection() {
  const products = useProducts();
  const [category, setCategory] = useState('All');
  const shown = useMemo(() => products.slice(0, 8).filter((p) => category === 'All' || p.category === category), [products, category]);

  return (
    <section id="collection" className="scroll-mt-24 bg-cream/60 py-24 lg:py-36">
      <div className="shell">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow text-terracotta">The Collection</p>
            </Reveal>
            <SplitWords text={'Eight blends,\none for every _mood._'} className="display-lg mt-6 text-forest" />
          </div>
          <Reveal delay={0.1} className="lg:col-span-4 lg:col-start-9">
            <p className="text-[16px] leading-relaxed text-muted">
              From the bold depth of Assam to the floral lift of Darjeeling — each tea is blended in small batches and packed fresh, ready for your kettle.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.15} className="mt-12 flex flex-col gap-4 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
          <CategoryTabs value={category} onChange={setCategory} />
          <Link to="/teas" className="hidden items-center gap-2 text-[12px] font-semibold tracking-[0.16em] text-forest uppercase sm:inline-flex">
            <span className="link-line">Shop all</span> <ArrowRight size={14} />
          </Link>
        </Reveal>

        <motion.div layout className="mt-14 grid grid-cols-1 gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.3 } }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 1, ease: EASE, delay: (i % 4) * 0.1 }}
                className={cx(category === 'All' && i % 2 === 1 && 'lg:translate-y-16')}
              >
                <ProductCard product={p} index={products.indexOf(p)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-20 text-center lg:mt-32">
          <Link to="/teas" className="btn btn-primary">
            View the full collection <ArrowRight size={16} className="btn-arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
