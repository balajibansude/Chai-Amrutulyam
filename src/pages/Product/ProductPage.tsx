import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Clock, Droplets, Leaf, MapPin, Minus, Plus, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { EASE, Reveal, SplitWords } from '../../components/common/Motion';
import { Breadcrumbs } from '../../components/common/PageHeader';
import { QuantityStepper } from '../../components/common/QuantityStepper';
import { Rating } from '../../components/common/Rating';
import { AddButton, ProductCard } from '../../components/product/ProductCard';
import { TasteProfile } from '../../components/product/TasteProfile';
import { useAddToCart } from '../../hooks/useAddToCart';
import { useProducts, useSettings } from '../../hooks/useStore';
import { cx, money } from '../../utils/format';
import NotFound from '../NotFound';

function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className="flex flex-col-reverse gap-4 lg:flex-row">
      <div className="flex gap-3 lg:flex-col">
        {images.map((src, i) => (
          <button
            key={src}
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1}`}
            aria-pressed={i === active}
            className={cx('h-24 w-20 overflow-hidden rounded-[4px] ring-1 ring-offset-2 ring-offset-ivory transition', i === active ? 'ring-forest' : 'opacity-60 ring-transparent hover:opacity-100')}
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
      <div
        className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-[6px] bg-cream"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        <AnimatePresence mode="sync">
          <motion.img
            key={images[active]}
            src={images[active]}
            alt={alt}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 ease-out"
            style={zoom ? { transform: 'scale(1.6)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
        </AnimatePresence>
      </div>
    </div>
  );
}

function Accordion({ title, icon, children, defaultOpen = false }: { title: string; icon: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-line">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 py-5 text-left">
        <span className="flex items-center gap-3 font-display text-2xl text-forest">
          <span className="text-gold">{icon}</span>
          {title}
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full border border-line text-forest">{open ? <Minus size={14} /> : <Plus size={14} />}</span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} className="overflow-hidden">
            <div className="pb-6 text-[15px] leading-relaxed text-muted">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const products = useProducts();
  const settings = useSettings();
  const navigate = useNavigate();
  const add = useAddToCart();
  const product = products.find((p) => p.slug === slug);
  const [qty, setQty] = useState(1);

  useEffect(() => setQty(1), [slug]);

  if (!product) return <NotFound />;

  const related = products.filter((p) => p.id !== product.id && p.available).sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category)).slice(0, 4);

  return (
    <>
      <section className="shell pt-28 pb-20 lg:pt-36 lg:pb-28">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Our Teas', to: '/teas' }, { label: product.name }]} />

        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <motion.div className="lg:col-span-7" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE }}>
            <div className="lg:sticky lg:top-32">
              <Gallery images={[product.image, product.hoverImage]} alt={product.imageAlt} />
            </div>
          </motion.div>

          <div className="lg:col-span-5">
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">{product.category}</span>
                {product.badge && <span className="chip bg-terracotta/10 text-terracotta">{product.badge}</span>}
                {!product.available && <span className="chip bg-forest text-ivory">Currently unavailable</span>}
              </div>
              <SplitWords as="h1" immediate text={product.name} className="mt-4 font-display text-[clamp(2.6rem,4.4vw,4.2rem)] leading-[0.98] text-forest" />
              <p className="mt-4 font-display text-2xl text-tea italic">{product.tagline}</p>
              <div className="mt-5 flex items-center gap-4">
                <Rating value={product.rating} reviews={product.reviews} />
              </div>

              <div className="mt-8 flex items-baseline gap-4 border-y border-line py-6">
                <span className="font-display text-5xl text-forest">{money(product.price)}</span>
                <span className="text-sm text-muted">{product.weight} · inclusive of all taxes</span>
              </div>

              <p className="mt-6 leading-relaxed text-muted">{product.story}</p>

              <div className="mt-8 flex flex-wrap gap-2">
                {product.notes.map((n) => (
                  <span key={n} className="rounded-full border border-gold/40 px-4 py-1.5 text-xs font-semibold tracking-[0.06em] text-forest">
                    {n}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <QuantityStepper value={qty} onChange={setQty} />
                <AddButton product={product} quantity={qty} className="flex-1 py-4" />
              </div>
              <button
                disabled={!product.available}
                onClick={() => add(product, qty) && navigate('/checkout')}
                className="btn btn-ghost mt-3 w-full py-4 text-forest"
              >
                Buy it now <ArrowRight size={16} className="btn-arrow" />
              </button>

              <ul className="mt-8 grid grid-cols-3 gap-3 text-center text-[11px] leading-tight text-muted">
                <li className="rounded-xl bg-cream/70 p-4">
                  <Truck size={18} className="mx-auto mb-2 text-gold" />
                  Free delivery over {money(settings.freeDeliveryThreshold)}
                </li>
                <li className="rounded-xl bg-cream/70 p-4">
                  <ShieldCheck size={18} className="mx-auto mb-2 text-gold" />
                  Cash on delivery
                </li>
                <li className="rounded-xl bg-cream/70 p-4">
                  <Leaf size={18} className="mx-auto mb-2 text-gold" />
                  Freshly packed
                </li>
              </ul>

              <div className="mt-10">
                <h2 className="font-sans mb-5 text-[11px] font-semibold tracking-[0.22em] text-muted uppercase">Taste profile</h2>
                <TasteProfile profile={product.profile} />
              </div>

              <div className="mt-10 border-t border-line">
                <Accordion title="Brewing ritual" icon={<Clock size={18} />} defaultOpen>
                  <dl className="grid gap-3 sm:grid-cols-3">
                    {[
                      ['Water', product.brewing.water],
                      ['Steep', product.brewing.time],
                      ['Serve', product.brewing.serve],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-xl border border-line p-4">
                        <dt className="font-sans text-[10px] font-semibold tracking-[0.2em] text-gold uppercase">{k}</dt>
                        <dd className="mt-1 text-sm text-forest">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </Accordion>
                <Accordion title="Ingredients" icon={<Droplets size={18} />}>
                  {product.ingredients.join(', ')}. No artificial flavours, colours or preservatives.
                </Accordion>
                <Accordion title="Origin" icon={<MapPin size={18} />}>
                  {product.origin}. Each batch is tasted before blending and packed in small runs for freshness.
                </Accordion>
                <Accordion title="Delivery & returns" icon={<RotateCcw size={18} />}>
                  Delivery charges of {money(settings.deliveryFee)} apply below {money(settings.freeDeliveryThreshold)}. If anything arrives damaged, contact us
                  within 7 days and we’ll make it right.
                </Accordion>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-cream/50 py-24">
          <div className="shell">
            <div className="flex items-end justify-between gap-6">
              <SplitWords text={'You may also _love_'} className="display-md text-forest" />
              <Reveal>
                <Link to="/teas" className="hidden items-center gap-2 text-[12px] font-semibold tracking-[0.16em] text-forest uppercase sm:inline-flex">
                  <span className="link-line">All teas</span> <ArrowRight size={14} />
                </Link>
              </Reveal>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.08}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mobile sticky purchase bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-ivory/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg leading-tight text-forest">{product.name}</p>
          <p className="text-sm font-semibold text-forest">{money(product.price * qty)}</p>
        </div>
        <AddButton product={product} quantity={qty} className="py-3" />
      </div>
      <div className="h-20 lg:hidden" />
    </>
  );
}
