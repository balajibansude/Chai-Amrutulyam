import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAddToCart } from '../../hooks/useAddToCart';
import type { Product } from '../../types';
import { cx, money } from '../../utils/format';
import { EASE } from '../common/Motion';
import { Rating } from '../common/Rating';

export function AddButton({ product, className, label = 'Add to bag', quantity = 1 }: { product: Product; className?: string; label?: string; quantity?: number }) {
  const add = useAddToCart();
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1600);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      disabled={!product.available}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (add(product, quantity)) setAdded(true);
      }}
      className={cx('btn', added ? 'bg-tea text-ivory' : 'btn-primary', className)}
      aria-label={product.available ? `${label}: ${product.name}` : `${product.name} is unavailable`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!product.available ? (
          <motion.span key="na">Sold out</motion.span>
        ) : added ? (
          <motion.span key="ok" className="flex items-center gap-2" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.25 }}>
            <motion.span initial={{ scale: 0, rotate: -45 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 15 }}>
              <Check size={16} />
            </motion.span>
            Added
          </motion.span>
        ) : (
          <motion.span key="add" className="flex items-center gap-2" initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.25 }}>
            <Plus size={16} /> {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export function ProductCard({ product, index, className }: { product: Product; index?: number; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  const href = `/teas/${product.slug}`;
  return (
    <article className={cx('group relative', className)}>
      <Link to={href} className="relative block aspect-[4/5] overflow-hidden rounded-[6px] bg-cream" aria-label={`View ${product.name}`}>
        {!loaded && <span className="absolute inset-0 animate-pulse bg-gradient-to-br from-cream via-sand/60 to-cream" aria-hidden />}
        <img
          src={product.image}
          alt={product.imageAlt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={cx(
            'absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-[1400ms] ease-(--ease-silk) group-hover:scale-[1.06]',
            loaded ? 'opacity-100' : 'opacity-0',
            !product.available && 'grayscale-[60%]',
          )}
        />
        <img
          src={product.hoverImage}
          alt=""
          aria-hidden
          loading="lazy"
          className="absolute inset-0 h-full w-full scale-[1.08] object-cover opacity-0 transition-[transform,opacity] duration-[1100ms] ease-(--ease-silk) group-hover:scale-100 group-hover:opacity-100"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-forest-deep/55 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

        {index !== undefined && (
          <span className="absolute top-4 left-4 grid h-9 w-9 place-items-center rounded-full bg-forest-deep/45 font-display text-[15px] text-ivory italic backdrop-blur-md">{String(index + 1).padStart(2, '0')}</span>
        )}
        {(product.badge || !product.available) && (
          <span className={cx('chip absolute top-4 right-4 backdrop-blur-md', product.available ? 'bg-ivory/85 text-terracotta' : 'bg-forest-deep/80 text-ivory')}>
            {product.available ? product.badge : 'Sold out'}
          </span>
        )}

        {/* Quick add slides up from the bottom edge on hover; always visible on touch. */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 transition-all duration-700 ease-(--ease-silk) [@media(hover:hover)]:translate-y-[130%] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
          <AddButton product={product} className="flex-1 py-3 text-[12px]" />
          <span className="hidden h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-ivory text-forest sm:grid" aria-hidden>
            <ArrowUpRight size={17} />
          </span>
        </div>
      </Link>

      <div className="pt-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10.5px] font-semibold tracking-[0.22em] text-gold uppercase">{product.category}</p>
          <Rating value={product.rating} reviews={product.reviews} size={11} className="text-muted" />
        </div>
        <div className="mt-2 flex items-start justify-between gap-4">
          <h3 className="text-[1.65rem] leading-[1.05] text-forest">
            <Link to={href} className="bg-[linear-gradient(var(--color-gold),var(--color-gold))] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-700 ease-(--ease-silk) group-hover:bg-[length:100%_1px]">
              {product.name}
            </Link>
          </h3>
          <p className="pt-1 font-display text-2xl text-forest tabular-nums">{money(product.price)}</p>
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">{product.tagline}</p>
        <Link to={href} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-forest uppercase">
          <span className="link-line">View details</span>
          <ArrowUpRight size={13} className="transition-transform duration-500 group-hover:rotate-45" />
        </Link>
      </div>
    </article>
  );
}

export const cardVariants = {
  hidden: { opacity: 0, y: 50 },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } },
};
