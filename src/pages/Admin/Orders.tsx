import { motion } from 'motion/react';
import { ChevronRight, Search, ShoppingBag } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState, SourceTag } from '../../components/admin/AdminUI';
import { OrderDrawer } from '../../components/admin/OrderDrawer';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAdmin } from '../../layouts/AdminLayout';
import { useOrders } from '../../hooks/useStore';
import { ORDER_STATUSES } from '../../types';
import { cx, formatDate, money, relativeTime } from '../../utils/format';

const SORTS = { newest: 'Newest first', oldest: 'Oldest first', high: 'Highest value', low: 'Lowest value' } as const;

export default function Orders() {
  const { orders, includeDemo } = useAdmin();
  const allOrders = useOrders();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? 'All';
  const q = params.get('q') ?? '';
  const source = params.get('source') ?? 'all';
  const sort = (params.get('sort') ?? 'newest') as keyof typeof SORTS;
  const openId = params.get('open');
  const [search, setSearch] = useState(q);
  useEffect(() => setSearch(q), [q]);

  const setParam = (k: string, v: string | null) => {
    setParams(
      () => {
        // Read the live URL: the hook's params can lag a render behind during transitions.
        const n = new URLSearchParams(window.location.search);
        if (!v) n.delete(k);
        else n.set(k, v);
        return n;
      },
      { replace: true },
    );
  };
  const close = useCallback(() => {
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        n.delete('open');
        return n;
      },
      { replace: true },
    );
  }, [setParams]);

  const counts = useMemo(() => Object.fromEntries(ORDER_STATUSES.map((s) => [s, orders.filter((o) => o.status === s).length])), [orders]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = orders.filter(
      (o) =>
        (status === 'All' || o.status === status) &&
        (source === 'all' || o.source === source) &&
        (!term || [o.id, o.customer.name, o.customer.email, o.customer.phone, o.address.city, o.address.pin].some((f) => f.toLowerCase().includes(term))),
    );
    list = [...list].sort((a, b) =>
      sort === 'oldest' ? a.createdAt.localeCompare(b.createdAt) : sort === 'high' ? b.total - a.total : sort === 'low' ? a.total - b.total : b.createdAt.localeCompare(a.createdAt),
    );
    return list;
  }, [orders, status, source, q, sort]);

  const openOrder = allOrders.find((o) => o.id === openId);

  return (
    <div className="space-y-5">
      {/* Status tabs */}
      <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {['All', ...ORDER_STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => setParam('status', s === 'All' ? null : s)}
            className={cx('flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition', status === s ? 'border-forest bg-forest text-ivory' : 'border-line bg-white text-forest hover:border-forest/50')}
          >
            {s}
            <span className={cx('rounded-full px-1.5 text-[10px]', status === s ? 'bg-white/15' : 'bg-cream')}>{s === 'All' ? orders.length : counts[s]}</span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search orders</span>
            <Search size={15} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setParam('q', e.target.value); }} placeholder="Search by order ID, name, phone, city or PIN" className="field rounded-full py-2.5 pl-10 text-sm" />
          </label>
          <div className="flex gap-2">
            {includeDemo && (
              <select value={source} onChange={(e) => setParam('source', e.target.value === 'all' ? null : e.target.value)} className="field rounded-full py-2.5 text-sm md:w-36" aria-label="Filter by source">
                <option value="all">All sources</option>
                <option value="live">Live only</option>
                <option value="demo">Demo only</option>
              </select>
            )}
            <select value={sort} onChange={(e) => setParam('sort', e.target.value === 'newest' ? null : e.target.value)} className="field rounded-full py-2.5 text-sm md:w-40" aria-label="Sort orders">
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={ShoppingBag} title={orders.length ? 'No matching orders' : 'No orders yet'} copy={orders.length ? 'Try another search term or status filter.' : 'Orders placed on the storefront will appear here in real time.'} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px]">
              <thead className="table-head border-b border-line bg-cream/40">
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th className="!text-right">Total</th>
                  <th className="w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((o, i) => (
                  <motion.tr
                    key={o.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(i, 12) * 0.025 }}
                    onClick={() => setParam('open', o.id)}
                    className="table-row group cursor-pointer transition hover:bg-cream/50"
                  >
                    <td>
                      <p className="font-mono text-[13px] font-semibold text-forest">{o.id}</p>
                      <p className="mt-0.5 flex items-center gap-2 text-[11px] text-muted" title={formatDate(o.createdAt)}>
                        {relativeTime(o.createdAt)} <SourceTag source={o.source} />
                      </p>
                    </td>
                    <td>
                      <p className="font-medium text-forest">{o.customer.name}</p>
                      <p className="text-xs text-muted">+91 {o.customer.phone}</p>
                    </td>
                    <td>
                      <div className="flex -space-x-2">
                        {o.items.slice(0, 3).map((it) => (
                          <img key={it.productId} src={it.image} alt={it.name} title={`${it.quantity} × ${it.name}`} className="h-8 w-8 rounded-full border-2 border-white object-cover" />
                        ))}
                      </div>
                    </td>
                    <td className="text-muted">
                      {o.address.city} <span className="text-xs">· {o.address.pin}</span>
                    </td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="text-right font-semibold tabular-nums">{money(o.total)}</td>
                    <td>
                      <ChevronRight size={16} className="text-muted transition group-hover:translate-x-1 group-hover:text-forest" />
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-line px-4 py-3 text-xs text-muted">
          Showing {filtered.length} of {orders.length} orders
        </p>
      </div>

      <OrderDrawer order={openOrder} onClose={close} />
    </div>
  );
}
