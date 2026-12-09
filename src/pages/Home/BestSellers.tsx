import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EASE, Reveal, SplitWords } from '../../components/common/Motion';
import { Rating } from '../../components/common/Rating';
import { AddButton } from '../../components/product/ProductCard';
import { TasteProfile } from '../../components/product/TasteProfile';
import { useProducts } from '../../hooks/useStore';
import { cx, money } from '../../utils/format';

const INTERVAL = 7000;

export function BestSellers() {
  const products = useProducts();
  const best = useMemo(() => products.filter((p) => p.bestseller).slice(0, 4), [products]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const current = best[Math.min(active, best.length - 1)];

  useEffect(() => {
    if (paused || reduce || best.length < 2) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % best.length), INTERVAL);
    return () => clearTimeout(t);
  }, [active, paused, reduce, best.length]);

  if (!current) return null;

  return (
    <section className="py-24 lg:py-36" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)}>
      <div className="shell">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Reveal>
              <p className="eyebrow text-terracotta">Best sellers</p>
            </Reveal>
            <SplitWords text={'Loved in every _kitchen._'} className="display-lg mt-6 text-forest" />
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-muted">The blends our customers come back for again and again — the heart of the Chai Amrutulyam table.</p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Large image */}
          <Reveal className="relative lg:col-span-6">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-cream sm:aspect-square">
              <AnimatePresence mode="sync">
                <motion.img
                  key={current.id}
                  src={current.image}
                  alt={current.imageAlt}
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ opacity: 0, scale: 1.12 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.2, ease: EASE }}
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-forest-deep/50 via-transparent to-transparent" />
              <AnimatePresence mode="wait">
                <motion.span
                  key={current.id + 'n'}
                  className="absolute bottom-5 left-6 font-display text-[7rem] leading-none text-ivory/90 italic sm:text-[9rem]"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  0{active + 1}
                </motion.span>
              </AnimatePresence>
              {current.badge && <span className="chip absolute top-5 left-5 bg-ivory/90 text-terracotta">{current.badge}</span>}
            </div>
          </Reveal>

          {/* Details + selector */}
          <div className="flex flex-col lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div key={current.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.6, ease: EASE }}>
                <p className="text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">
                  {current.category} · {current.origin}
                </p>
                <h3 className="mt-3 font-display text-5xl leading-none text-forest sm:text-6xl">{current.name}</h3>
                <p className="mt-4 font-display text-2xl text-tea italic">{current.tagline}</p>
                <p className="mt-5 max-w-lg leading-relaxed text-muted">{current.description}</p>
                <div className="mt-6 flex flex-wrap items-center gap-6">
                  <span className="font-display text-4xl text-forest">{money(current.price)}</span>
                  <span className="text-sm text-muted">{current.weight}</span>
                  <Rating value={current.rating} reviews={current.reviews} />
                </div>
                <TasteProfile profile={current.profile} className="mt-8 max-w-lg" />
                <div className="mt-8 flex flex-wrap gap-3">
                  <AddButton product={current} />
                  <Link to={`/teas/${current.slug}`} className="btn btn-ghost text-forest">
                    Discover more <ArrowRight size={16} className="btn-arrow" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            <ul className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:mt-auto lg:pt-10" aria-label="Choose a best seller">
              {best.map((p, i) => (
                <li key={p.id}>
                  <button onClick={() => setActive(i)} className="group w-full text-left" aria-pressed={i === active}>
                    <div className="relative h-[2px] overflow-hidden bg-line">
                      {i === active && (
                        <motion.span
                          key={`${active}-${paused}`}
                          className="absolute inset-y-0 left-0 bg-gold"
                          initial={{ width: paused || reduce ? '100%' : '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: paused || reduce ? 0 : INTERVAL / 1000, ease: 'linear' }}
                        />
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <img src={p.image} alt="" className={cx('h-14 w-11 rounded object-cover transition duration-500', i === active ? 'opacity-100' : 'opacity-50 grayscale group-hover:opacity-90 group-hover:grayscale-0')} />
                      <span className={cx('font-display text-lg leading-tight transition-colors', i === active ? 'text-forest' : 'text-muted group-hover:text-forest')}>{p.name}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
