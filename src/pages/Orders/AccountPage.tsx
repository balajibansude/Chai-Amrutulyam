import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, LayoutDashboard, LogOut, Package } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EASE, Reveal } from '../../components/common/Motion';
import { OrderProgress } from '../../components/common/OrderProgress';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useOrders, useSession } from '../../hooks/useStore';
import { ui } from '../../hooks/useUI';
import { authService } from '../../services/authService';
import { cx, formatDate, money } from '../../utils/format';

export default function AccountPage() {
  const session = useSession()!;
  const orders = useOrders();
  const navigate = useNavigate();
  const mine = useMemo(
    () => orders.filter((o) => o.source === 'live' && (o.userId === session.id || o.customer.email.toLowerCase() === session.email.toLowerCase())),
    [orders, session],
  );
  const [open, setOpen] = useState<string | null>(mine[0]?.id ?? null);

  return (
    <>
      <PageHeader
        eyebrow="My account"
        title={`Namaste, _${session.name.split(' ')[0]}._`}
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Account' }]}
        aside={
          <div className="space-y-1 text-sm text-muted">
            <p className="font-semibold text-forest">{session.name}</p>
            <p>{session.email}</p>
            {session.phone && <p>+91 {session.phone}</p>}
            <div className="flex flex-wrap gap-3 pt-4">
              {session.role === 'admin' && (
                <Link to="/admin" className="btn btn-primary py-2.5 text-xs">
                  <LayoutDashboard size={14} /> Admin dashboard
                </Link>
              )}
              <button
                onClick={() => {
                  authService.logout();
                  ui.toast({ title: 'Signed out', tone: 'info' });
                  navigate('/');
                }}
                className="btn btn-ghost py-2.5 text-xs text-forest"
              >
                <LogOut size={14} /> Sign out
              </button>
            </div>
          </div>
        }
      />

      <section className="shell pt-14 pb-28">
        <h2 className="text-4xl text-forest">Order history</h2>
        {mine.length === 0 ? (
          <Reveal className="mt-10 rounded-[6px] border border-dashed border-line p-12 text-center">
            <Package size={34} strokeWidth={1.3} className="mx-auto text-gold" />
            <p className="mt-4 font-display text-3xl text-forest">No orders yet</p>
            <p className="mt-2 text-muted">When you place an order, you’ll be able to follow it here.</p>
            <Link to="/teas" className="btn btn-primary mt-8">
              Start shopping
            </Link>
          </Reveal>
        ) : (
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {mine.map((o) => {
              const isOpen = open === o.id;
              return (
                <li key={o.id}>
                  <button onClick={() => setOpen(isOpen ? null : o.id)} aria-expanded={isOpen} className="grid w-full grid-cols-2 items-center gap-4 py-6 text-left sm:grid-cols-12">
                    <span className="sm:col-span-4">
                      <span className="block font-mono text-sm font-semibold text-forest">{o.id}</span>
                      <span className="text-xs text-muted">{formatDate(o.createdAt)}</span>
                    </span>
                    <span className="hidden -space-x-3 sm:col-span-3 sm:flex">
                      {o.items.slice(0, 4).map((it) => (
                        <img key={it.productId} src={it.image} alt="" className="h-11 w-11 rounded-full border-2 border-ivory object-cover" />
                      ))}
                    </span>
                    <span className="justify-self-end sm:col-span-2 sm:justify-self-start">
                      <StatusBadge status={o.status} />
                    </span>
                    <span className="font-display text-2xl text-forest sm:col-span-2 sm:text-right">{money(o.total)}</span>
                    <span className="justify-self-end sm:col-span-1">
                      <ChevronDown size={18} className={cx('text-muted transition-transform duration-500', isOpen && 'rotate-180')} />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
                        <div className="grid gap-8 pb-8 lg:grid-cols-2">
                          <div className="rounded-[6px] bg-cream/60 p-6">
                            <OrderProgress order={o} />
                          </div>
                          <div className="text-sm">
                            <ul className="space-y-2">
                              {o.items.map((it) => (
                                <li key={it.productId} className="flex justify-between">
                                  <span>
                                    {it.quantity} × {it.name}
                                  </span>
                                  <span className="tabular-nums">{money(it.price * it.quantity)}</span>
                                </li>
                              ))}
                            </ul>
                            <p className="mt-4 text-muted">
                              Delivering to {o.address.house}, {o.address.street}, {o.address.city} — {o.address.pin}
                            </p>
                            <Link to={`/order/${o.id}`} className="link-line mt-4 inline-block text-xs font-semibold tracking-[0.14em] text-forest uppercase">
                              View confirmation
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
