import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FreeDeliveryMeter } from '../../components/cart/CartDrawer';
import { EASE } from '../../components/common/Motion';
import { PageHeader } from '../../components/common/PageHeader';
import { QuantityStepper } from '../../components/common/QuantityStepper';
import { useCart } from '../../hooks/useStore';
import { cartService } from '../../services/cartService';
import { money } from '../../utils/format';

export default function CartPage() {
  const cart = useCart();
  return (
    <>
      <PageHeader eyebrow="Your selection" title={'Your _Bag_'} crumbs={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />
      <section className="shell pt-12 pb-28">
        {cart.lines.length === 0 ? (
          <div className="mx-auto max-w-md py-16 text-center">
            <span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-cream text-gold">
              <ShoppingBag size={34} strokeWidth={1.3} />
            </span>
            <h2 className="mt-6 text-4xl text-forest">Your bag is empty</h2>
            <p className="mt-2 text-muted">Every great day starts with a great cup. Let’s find yours.</p>
            <Link to="/teas" className="btn btn-primary mt-8">
              Shop our teas <ArrowRight size={16} className="btn-arrow" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="hidden grid-cols-12 border-b border-line pb-3 text-[11px] font-semibold tracking-[0.18em] text-muted uppercase sm:grid">
                <span className="col-span-6">Product</span>
                <span className="col-span-3 text-center">Quantity</span>
                <span className="col-span-3 text-right">Total</span>
              </div>
              <ul>
                <AnimatePresence initial={false}>
                  {cart.lines.map((l) => (
                    <motion.li
                      key={l.product.id}
                      layout
                      exit={{ opacity: 0, x: -40, height: 0 }}
                      transition={{ duration: 0.45, ease: EASE }}
                      className="grid grid-cols-12 items-center gap-4 overflow-hidden border-b border-line py-6"
                    >
                      <div className="col-span-12 flex items-center gap-5 sm:col-span-6">
                        <Link to={`/teas/${l.product.slug}`} className="h-32 w-24 shrink-0 overflow-hidden rounded-[4px] bg-cream">
                          <img src={l.product.image} alt={l.product.imageAlt} className="h-full w-full object-cover transition duration-700 hover:scale-105" />
                        </Link>
                        <div>
                          <p className="text-[10px] font-semibold tracking-[0.2em] text-gold uppercase">{l.product.category}</p>
                          <Link to={`/teas/${l.product.slug}`} className="font-display text-2xl leading-tight text-forest hover:text-tea">
                            {l.product.name}
                          </Link>
                          <p className="text-sm text-muted">
                            {l.product.weight} · {money(l.product.price)}
                          </p>
                          {!l.product.available && <p className="mt-1 text-xs font-semibold text-terracotta">Currently unavailable — please remove</p>}
                          <button onClick={() => cartService.remove(l.product.id)} className="mt-2 flex items-center gap-1.5 text-xs text-muted transition hover:text-terracotta">
                            <Trash2 size={13} /> Remove
                          </button>
                        </div>
                      </div>
                      <div className="col-span-6 sm:col-span-3 sm:text-center">
                        <QuantityStepper value={l.quantity} onChange={(q) => cartService.setQuantity(l.product.id, q)} />
                      </div>
                      <p className="col-span-6 text-right font-display text-2xl text-forest tabular-nums sm:col-span-3">{money(l.lineTotal)}</p>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              <Link to="/teas" className="mt-8 inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.16em] text-forest uppercase">
                <span className="link-line">Continue shopping</span>
              </Link>
            </div>

            <aside className="lg:col-span-4">
              <div className="rounded-[6px] bg-forest p-8 text-ivory lg:sticky lg:top-32">
                <h2 className="text-3xl">Order summary</h2>
                <div className="mt-6 rounded-xl bg-ivory/95 p-4">
                  <FreeDeliveryMeter subtotal={cart.subtotal} remaining={cart.remainingForFree} />
                </div>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ivory/70">Subtotal ({cart.count} items)</dt>
                    <dd className="tabular-nums">{money(cart.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ivory/70">Delivery</dt>
                    <dd className="tabular-nums">{cart.delivery === 0 ? 'Complimentary' : money(cart.delivery)}</dd>
                  </div>
                  <div className="flex items-baseline justify-between border-t border-ivory/15 pt-4">
                    <dt className="font-display text-2xl">Total</dt>
                    <dd className="font-display text-3xl text-gold-soft tabular-nums">{money(cart.total)}</dd>
                  </div>
                </dl>
                <Link to="/checkout" className="btn btn-gold mt-8 w-full py-4">
                  Proceed to checkout <ArrowRight size={16} className="btn-arrow" />
                </Link>
                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-ivory/60">
                  <ShieldCheck size={14} /> Cash on delivery available
                </p>
              </div>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}
