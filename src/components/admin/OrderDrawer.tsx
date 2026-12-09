import { AnimatePresence, motion } from 'motion/react';
import { Banknote, Clock, Copy, Mail, MapPin, MessageCircle, Phone, RefreshCw, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useEscape, useLockBody } from '../../hooks/useLockBody';
import { ui } from '../../hooks/useUI';
import { orderService } from '../../services/orderService';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../../types';
import { cx, formatDateTime, money } from '../../utils/format';
import { EASE } from '../common/Motion';
import { STATUS_STYLES, StatusBadge } from '../common/StatusBadge';
import { SourceTag } from './AdminUI';

export function OrderDrawer({ order, onClose }: { order: Order | undefined; onClose: () => void }) {
  const open = !!order;
  useLockBody(open);
  useEscape(open, useCallback(onClose, [onClose]));
  const [next, setNext] = useState<OrderStatus>('Pending');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (order) {
      setNext(order.status);
      setNote('');
    }
  }, [order?.id, order?.status]);

  const save = () => {
    if (!order || next === order.status) return;
    orderService.updateStatus(order.id, next, note);
    ui.toast({ title: `Order marked ${next}`, description: 'WhatsApp update simulated for the customer.', tone: 'success' });
    setNote('');
  };

  return (
    <AnimatePresence>
      {order && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-forest-deep/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`Order ${order.id}`}
            className="absolute top-0 right-0 flex h-full w-full max-w-[560px] flex-col bg-[#fbf8f2] shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <header className="flex items-start justify-between gap-4 border-b border-line bg-white px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-mono text-lg font-semibold text-forest">{order.id}</p>
                  <button onClick={() => navigator.clipboard?.writeText(order.id)} className="text-muted hover:text-forest" aria-label="Copy order ID">
                    <Copy size={14} />
                  </button>
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted">
                  {formatDateTime(order.createdAt)} <SourceTag source={order.source} /> <StatusBadge status={order.status} />
                </div>
              </div>
              <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full border border-line transition hover:rotate-90" aria-label="Close order details">
                <X size={18} />
              </button>
            </header>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {/* Status update */}
              <section className="rounded-2xl border border-line bg-white p-5">
                <h3 className="font-display text-xl text-forest">Update status</h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {ORDER_STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setNext(s)}
                      className={cx('rounded-full border px-3 py-1.5 text-xs font-semibold transition', next === s ? 'border-transparent text-white' : 'border-line text-forest hover:border-forest')}
                      style={next === s ? { background: STATUS_STYLES[s].color } : undefined}
                      aria-pressed={next === s}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add an internal note (optional)" className="field mt-4 py-2.5 text-sm" />
                <button onClick={save} disabled={next === order.status} className="btn btn-primary mt-4 w-full py-3 text-xs">
                  {next === order.status ? 'Choose a new status' : `Save · mark as ${next}`}
                </button>
              </section>

              {/* Customer */}
              <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-line bg-white p-5 text-sm">
                  <h3 className="font-sans text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">Customer</h3>
                  <p className="mt-3 font-semibold text-forest">{order.customer.name}</p>
                  <p className="mt-2 flex items-center gap-2 text-muted">
                    <Mail size={13} /> <span className="truncate">{order.customer.email}</span>
                  </p>
                  <p className="mt-1 flex items-center gap-2 text-muted">
                    <Phone size={13} /> +91 {order.customer.phone}
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-white p-5 text-sm">
                  <h3 className="font-sans flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
                    <MapPin size={12} /> Delivery address
                  </h3>
                  <p className="mt-3 leading-relaxed text-muted">
                    {order.address.house}, {order.address.street}
                    {order.address.landmark && <>, {order.address.landmark}</>}
                    <br />
                    {order.address.city}, {order.address.state}
                    <br />
                    PIN {order.address.pin}
                  </p>
                </div>
              </section>

              {/* Items */}
              <section className="rounded-2xl border border-line bg-white p-5">
                <h3 className="font-sans text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">Items ({order.items.reduce((s, i) => s + i.quantity, 0)})</h3>
                <ul className="mt-3 divide-y divide-line">
                  {order.items.map((it) => (
                    <li key={it.productId} className="flex items-center gap-3 py-3">
                      <img src={it.image} alt="" className="h-12 w-10 rounded-md object-cover" />
                      <span className="flex-1 text-sm">
                        <span className="block font-medium text-forest">{it.name}</span>
                        <span className="text-xs text-muted">
                          {it.quantity} × {money(it.price)}
                        </span>
                      </span>
                      <span className="text-sm font-semibold tabular-nums">{money(it.price * it.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-2 space-y-1.5 border-t border-line pt-3 text-sm">
                  <div className="flex justify-between text-muted">
                    <dt>Subtotal</dt>
                    <dd>{money(order.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-muted">
                    <dt>Delivery</dt>
                    <dd>{order.delivery ? money(order.delivery) : 'Free'}</dd>
                  </div>
                  <div className="flex justify-between font-display text-xl text-forest">
                    <dt>Total</dt>
                    <dd>{money(order.total)}</dd>
                  </div>
                </dl>
                <p className="mt-3 flex items-center gap-2 rounded-xl bg-cream/70 px-3 py-2 text-xs text-forest">
                  <Banknote size={14} className="text-gold" /> Cash on Delivery · payment {order.payment.status}
                </p>
              </section>

              {/* History */}
              <section className="rounded-2xl border border-line bg-white p-5">
                <h3 className="font-sans flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
                  <Clock size={12} /> Order history
                </h3>
                <ol className="relative mt-4 space-y-4 border-l border-line pl-5">
                  {[...order.history].reverse().map((h, i) => (
                    <motion.li key={h.at + h.status} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="relative">
                      <span className="absolute top-1 -left-[25px] h-2.5 w-2.5 rounded-full ring-4 ring-white" style={{ background: STATUS_STYLES[h.status].color }} />
                      <p className="text-sm font-semibold text-forest">{h.status}</p>
                      <p className="text-xs text-muted">
                        {formatDateTime(h.at)}
                        {h.by && ` · ${h.by}`}
                      </p>
                      {h.note && <p className="mt-1 rounded-lg bg-cream/60 px-2.5 py-1.5 text-xs text-forest">{h.note}</p>}
                    </motion.li>
                  ))}
                </ol>
              </section>

              {/* Notifications */}
              <section className="rounded-2xl border border-line bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-sans flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
                    <MessageCircle size={12} /> WhatsApp notifications
                  </h3>
                  <button
                    onClick={() => {
                      orderService.resendNotification(order.id);
                      ui.toast({ title: 'Notification re-sent (simulated)', tone: 'info' });
                    }}
                    className="flex items-center gap-1.5 text-xs font-semibold text-forest hover:text-tea"
                  >
                    <RefreshCw size={12} /> Resend
                  </button>
                </div>
                {order.notifications.length === 0 ? (
                  <p className="mt-3 text-xs text-muted">No notifications recorded yet.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {[...order.notifications].reverse().map((n) => (
                      <li key={n.id} className="rounded-xl bg-[#e7f1ea] p-3 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-tea">
                            {n.event === 'order_placed' ? 'Order confirmation' : 'Status update'} → {n.to}
                          </span>
                          <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-semibold text-tea uppercase">{n.status}</span>
                        </div>
                        <p className="mt-1.5 leading-relaxed text-forest/80">{n.message}</p>
                        <p className="mt-1.5 text-[10px] text-muted">
                          {formatDateTime(n.at)} · {n.provider}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
