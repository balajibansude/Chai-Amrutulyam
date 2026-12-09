import { motion } from 'motion/react';
import { ArrowRight, Banknote, Copy, MapPin, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EASE, SplitWords } from '../../components/common/Motion';
import { OrderProgress } from '../../components/common/OrderProgress';
import { useOrders, useSession } from '../../hooks/useStore';
import { formatDate, money } from '../../utils/format';
import NotFound from '../NotFound';

function AnimatedCheck() {
  return (
    <motion.div className="relative mx-auto h-28 w-28" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.8, ease: EASE }}>
      <motion.span className="absolute inset-0 rounded-full bg-gold/20" animate={{ scale: [1, 1.35], opacity: [0.6, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay: 1 }} />
      <svg viewBox="0 0 100 100" className="relative h-full w-full">
        <motion.circle cx="50" cy="50" r="46" fill="var(--color-forest)" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.6, ease: EASE }} style={{ transformOrigin: 'center' }} />
        <motion.path
          d="M30 51 L44 65 L71 37"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
        />
      </svg>
    </motion.div>
  );
}

export default function ConfirmationPage() {
  const { id } = useParams();
  const orders = useOrders();
  const session = useSession();
  const order = orders.find((o) => o.id === id);
  const [copied, setCopied] = useState(false);
  if (!order) return <NotFound />;
  const wa = order.notifications.at(-1);

  return (
    <section className="shell pt-32 pb-28 lg:pt-40">
      <div className="mx-auto max-w-3xl text-center">
        <AnimatedCheck />
        <motion.p className="eyebrow mt-10 justify-center text-terracotta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          Order confirmed
        </motion.p>
        <SplitWords as="h1" immediate delay={0.7} text={`Thank you, _${order.customer.name.split(' ')[0]}._`} className="display-lg mt-5 text-forest" />
        <motion.p className="mx-auto mt-5 max-w-lg text-muted" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.8 }}>
          Your chai is on its way to being blended and packed. We’ve sent a confirmation to {order.customer.email}.
        </motion.p>

        <motion.div className="mt-8 inline-flex items-center gap-3 rounded-full border border-line bg-cream/70 py-2 pr-2 pl-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
          <span className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">Order ID</span>
          <span className="font-mono text-sm font-semibold text-forest">{order.id}</span>
          <button
            onClick={() => {
              void navigator.clipboard?.writeText(order.id);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="flex items-center gap-1.5 rounded-full bg-forest px-3 py-1.5 text-xs text-ivory"
            aria-label="Copy order ID"
          >
            <Copy size={12} /> {copied ? 'Copied' : 'Copy'}
          </button>
        </motion.div>
      </div>

      <motion.div className="mx-auto mt-16 max-w-4xl" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.9, ease: EASE }}>
        <div className="rounded-[6px] border border-line bg-white/50 p-6 sm:p-10">
          <OrderProgress order={order} />

          <div className="mt-10 grid gap-8 border-t border-line pt-8 md:grid-cols-2">
            <div>
              <h2 className="font-sans text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">Items</h2>
              <ul className="mt-4 space-y-4">
                {order.items.map((it) => (
                  <li key={it.productId} className="flex items-center gap-4">
                    <img src={it.image} alt="" className="h-16 w-12 rounded object-cover" />
                    <span className="flex-1">
                      <span className="block font-display text-lg leading-tight text-forest">{it.name}</span>
                      <span className="text-xs text-muted">
                        {it.quantity} × {money(it.price)}
                      </span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums">{money(it.price * it.quantity)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd>{money(order.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd>{order.delivery ? money(order.delivery) : 'Free'}</dd>
                </div>
                <div className="flex justify-between font-display text-2xl text-forest">
                  <dt>Total</dt>
                  <dd>{money(order.total)}</dd>
                </div>
              </dl>
            </div>
            <div className="space-y-6 text-sm text-muted">
              <div>
                <h2 className="font-sans flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                  <MapPin size={13} /> Delivering to
                </h2>
                <p className="mt-3 leading-relaxed">
                  <span className="font-semibold text-forest">{order.customer.name}</span>
                  <br />
                  {order.address.house}, {order.address.street}
                  {order.address.landmark && (
                    <>
                      <br />
                      {order.address.landmark}
                    </>
                  )}
                  <br />
                  {order.address.city}, {order.address.state} — {order.address.pin}
                  <br />
                  +91 {order.customer.phone}
                </p>
              </div>
              <div>
                <h2 className="font-sans flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
                  <Banknote size={13} /> Payment
                </h2>
                <p className="mt-3">Cash on Delivery — please keep {money(order.total)} ready.</p>
                <p className="mt-1 text-xs">Placed on {formatDate(order.createdAt)}</p>
              </div>
              <div className="rounded-xl bg-[#e7f1ea] p-4 text-[13px] text-tea">
                <p className="flex items-center gap-2 font-semibold">
                  <MessageCircle size={15} /> WhatsApp update
                </p>
                <p className="mt-1">
                  {wa ? 'A confirmation message was prepared for ' + wa.to + ' (simulated in this demo — no message is sent).' : 'Preparing your WhatsApp confirmation…'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/teas" className="btn btn-primary">
            Continue shopping <ArrowRight size={16} className="btn-arrow" />
          </Link>
          {session && (
            <Link to="/account" className="btn btn-ghost text-forest">
              View my orders
            </Link>
          )}
        </div>
      </motion.div>
    </section>
  );
}
