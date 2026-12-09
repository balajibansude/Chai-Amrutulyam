import { motion } from 'motion/react';
import type { CartSummary } from '../../services/cartService';
import { money } from '../../utils/format';

export function OrderSummary({ cart }: { cart: CartSummary }) {
  return (
    <div className="rounded-[6px] border border-line bg-cream/60 p-6 sm:p-8">
      <div className="flex items-baseline justify-between">
        <h2 className="text-3xl text-forest">Your order</h2>
        <span className="text-sm text-muted">
          {cart.count} item{cart.count === 1 ? '' : 's'}
        </span>
      </div>
      <ul className="mt-6 space-y-4">
        {cart.lines.map((l) => (
          <motion.li layout key={l.product.id} className="flex items-center gap-4">
            <span className="relative">
              <img src={l.product.image} alt="" className="h-20 w-16 rounded-[4px] object-cover" />
              <span className="absolute -top-2 -right-2 grid h-6 min-w-6 place-items-center rounded-full bg-forest px-1 text-[11px] font-bold text-ivory">{l.quantity}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-xl leading-tight text-forest">{l.product.name}</span>
              <span className="text-xs text-muted">
                {l.quantity} × {money(l.product.price)}
              </span>
            </span>
            <span className="font-semibold tabular-nums text-forest">{money(l.lineTotal)}</span>
          </motion.li>
        ))}
      </ul>
      <dl className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="tabular-nums">{money(cart.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Delivery charges</dt>
          <dd className="tabular-nums">{cart.delivery === 0 ? <span className="text-tea">Free</span> : money(cart.delivery)}</dd>
        </div>
        {cart.remainingForFree > 0 && (
          <p className="text-xs text-terracotta">Add {money(cart.remainingForFree)} more to get free delivery.</p>
        )}
        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <dt className="font-display text-2xl text-forest">Total</dt>
          <dd className="font-display text-3xl text-forest tabular-nums">{money(cart.total)}</dd>
        </div>
      </dl>
    </div>
  );
}
