import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useEscape, useLockBody } from '../../hooks/useLockBody';
import { useCart, useSettings } from '../../hooks/useStore';
import { ui, useUI } from '../../hooks/useUI';
import { cartService } from '../../services/cartService';
import { money } from '../../utils/format';
import { EASE } from '../common/Motion';
import { QuantityStepper } from '../common/QuantityStepper';

export function FreeDeliveryMeter({ subtotal, remaining }: { subtotal: number; remaining: number }) {
  const settings = useSettings();
  const pct = Math.min(100, (subtotal / settings.freeDeliveryThreshold) * 100);
  return (
    <div>
      <p className="flex items-center gap-2 text-[13px] text-forest">
        <Truck size={15} className="text-gold" />
        {remaining > 0 ? (
          <span>
            Add <b>{money(remaining)}</b> more for complimentary delivery
          </span>
        ) : (
          <span className="font-semibold">You’ve unlocked complimentary delivery</span>
        )}
      </p>
      <div className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-sand/70">
        <motion.div className="h-full rounded-full bg-gradient-to-r from-tea to-gold" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: EASE }} />
      </div>
    </div>
  );
}

export function CartDrawer() {
  const open = useUI((s) => s.cartOpen);
  const cart = useCart();
  const navigate = useNavigate();
  useLockBody(open);
  useEscape(open, useCallback(() => ui.closeCart(), []));

  const go = (to: string) => {
    ui.closeCart();
    navigate(to);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75]">
          <motion.div className="absolute inset-0 bg-forest-deep/50 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={ui.closeCart} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            className="absolute top-0 right-0 flex h-full w-full max-w-[460px] flex-col bg-ivory shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="text-3xl text-forest">
                Your Bag <span className="font-sans text-sm text-muted">({cart.count})</span>
              </h2>
              <button onClick={ui.closeCart} aria-label="Close bag" className="grid h-10 w-10 place-items-center rounded-full border border-line transition hover:rotate-90 hover:border-forest">
                <X size={18} />
              </button>
            </div>

            {cart.lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-10 text-center">
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2, duration: 0.6, ease: EASE }} className="mb-6 grid h-24 w-24 place-items-center rounded-full bg-cream text-gold">
                  <ShoppingBag size={34} strokeWidth={1.3} />
                </motion.div>
                <p className="font-display text-3xl text-forest">Your bag is waiting</p>
                <p className="mt-2 text-sm text-muted">Find a blend that feels like home — from bold Assam to fragrant Elaichi.</p>
                <button className="btn btn-primary mt-8" onClick={() => go('/teas')}>
                  Explore our teas <ArrowRight size={16} className="btn-arrow" />
                </button>
              </div>
            ) : (
              <>
                <div className="border-b border-line px-6 py-4">
                  <FreeDeliveryMeter subtotal={cart.subtotal} remaining={cart.remainingForFree} />
                </div>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {cart.lines.map((line) => (
                      <motion.li
                        key={line.product.id}
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30, height: 0, paddingTop: 0, paddingBottom: 0 }}
                        transition={{ duration: 0.45, ease: EASE }}
                        className="flex gap-4 overflow-hidden py-5"
                      >
                        <Link to={`/teas/${line.product.slug}`} onClick={ui.closeCart} className="h-28 w-[88px] shrink-0 overflow-hidden rounded-xl bg-cream">
                          <img src={line.product.image} alt={line.product.imageAlt} className="h-full w-full object-cover" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <Link to={`/teas/${line.product.slug}`} onClick={ui.closeCart} className="font-display text-xl leading-tight text-forest hover:text-tea">
                                {line.product.name}
                              </Link>
                              <p className="text-xs text-muted">
                                {line.product.weight} · {money(line.product.price)}
                              </p>
                              {!line.product.available && <p className="mt-1 text-xs font-semibold text-terracotta">Currently unavailable</p>}
                            </div>
                            <p className="font-semibold tabular-nums text-forest">{money(line.lineTotal)}</p>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <QuantityStepper size="sm" value={line.quantity} onChange={(q) => cartService.setQuantity(line.product.id, q)} />
                            <button onClick={() => cartService.remove(line.product.id)} className="flex items-center gap-1.5 text-xs text-muted transition hover:text-terracotta" aria-label={`Remove ${line.product.name}`}>
                              <Trash2 size={14} /> Remove
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-line bg-cream/60 px-6 pt-5 pb-6">
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted">Subtotal</dt>
                      <dd className="tabular-nums">{money(cart.subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted">Delivery</dt>
                      <dd className="tabular-nums">{cart.delivery === 0 ? 'Complimentary' : money(cart.delivery)}</dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-line pt-3">
                      <dt className="font-display text-2xl text-forest">Total</dt>
                      <dd className="font-display text-2xl text-forest tabular-nums">{money(cart.total)}</dd>
                    </div>
                  </dl>
                  <button className="btn btn-primary mt-5 w-full py-4" onClick={() => go('/checkout')}>
                    Proceed to checkout <ArrowRight size={16} className="btn-arrow" />
                  </button>
                  <button className="mt-3 w-full text-center text-xs font-semibold tracking-[0.12em] text-forest uppercase" onClick={() => go('/cart')}>
                    <span className="link-line">View full bag</span>
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
