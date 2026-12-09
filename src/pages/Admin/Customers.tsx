import { Mail, Phone, Search, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, SourceTag } from '../../components/admin/AdminUI';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useStore } from '../../hooks/useStore';
import { useAdmin } from '../../layouts/AdminLayout';
import { buildCustomers, type CustomerRow } from '../../utils/analytics';
import { cx, formatDate, initials, money } from '../../utils/format';

export default function Customers() {
  const { orders } = useAdmin();
  const users = useStore('users');
  const rows = useMemo(() => buildCustomers(users, orders), [users, orders]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'registered' | 'guest'>('all');
  const [selected, setSelected] = useState<CustomerRow | null>(null);

  const list = rows.filter(
    (r) =>
      (filter === 'all' || (filter === 'registered' ? r.registered : !r.registered)) &&
      (!q || `${r.name} ${r.email} ${r.phone}`.toLowerCase().includes(q.toLowerCase())),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative sm:w-80">
          <span className="sr-only">Search customers</span>
          <Search size={15} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or phone" className="field rounded-full bg-white py-2.5 pl-10 text-sm" />
        </label>
        <div className="flex gap-2">
          {(['all', 'registered', 'guest'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cx('rounded-full border px-4 py-2 text-xs font-semibold capitalize transition', filter === f ? 'border-forest bg-forest text-ivory' : 'border-line bg-white text-forest')}>
              {f === 'guest' ? 'Guest / demo' : f}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {list.length === 0 ? (
          <EmptyState icon={Users} title="No customers found" copy="Registered shoppers and anyone who places an order will be listed here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="table-head border-b border-line bg-cream/40">
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Type</th>
                  <th>Orders</th>
                  <th>Spent</th>
                  <th>Last order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((r) => (
                  <tr key={r.key} onClick={() => setSelected(r)} className="table-row cursor-pointer transition hover:bg-cream/40">
                    <td>
                      <div className="flex items-center gap-3">
                        <span className={cx('grid h-9 w-9 place-items-center rounded-full text-xs font-bold', r.registered ? 'bg-forest text-gold' : 'bg-cream text-forest')}>{initials(r.name)}</span>
                        <span className="font-medium text-forest">{r.name}</span>
                      </div>
                    </td>
                    <td className="text-xs text-muted">
                      <p>{r.email}</p>
                      {r.phone && <p>+91 {r.phone}</p>}
                    </td>
                    <td>
                      {r.registered ? (
                        <span className="rounded-md bg-tea/10 px-2 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-tea uppercase">Registered</span>
                      ) : (
                        <SourceTag source={r.source === 'live' ? 'live' : 'demo'} />
                      )}
                    </td>
                    <td className="tabular-nums">{r.orders.length}</td>
                    <td className="font-semibold tabular-nums">{money(r.spent)}</td>
                    <td className="text-muted">{r.lastOrder ? formatDate(r.lastOrder) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-line px-4 py-3 text-xs text-muted">
          {list.length} customers · {rows.filter((r) => r.registered).length} registered accounts
        </p>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ''} description={selected?.registered ? `Registered ${selected.joined ? formatDate(selected.joined) : ''}` : 'Guest / demo customer'} size="lg">
        {selected && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-cream/60 p-4">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">Orders</p>
                <p className="font-display text-3xl text-forest">{selected.orders.length}</p>
              </div>
              <div className="rounded-xl bg-cream/60 p-4">
                <p className="text-[10px] font-semibold tracking-[0.16em] text-muted uppercase">Lifetime spend</p>
                <p className="font-display text-3xl text-forest">{money(selected.spent)}</p>
              </div>
              <div className="rounded-xl bg-cream/60 p-4 text-sm text-forest">
                <p className="flex items-center gap-2 truncate">
                  <Mail size={13} className="text-gold" /> {selected.email}
                </p>
                {selected.phone && (
                  <p className="mt-2 flex items-center gap-2">
                    <Phone size={13} className="text-gold" /> +91 {selected.phone}
                  </p>
                )}
              </div>
            </div>
            <div>
              <h3 className="font-sans mb-3 text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">Order history</h3>
              {selected.orders.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted">No orders placed yet.</p>
              ) : (
                <ul className="divide-y divide-line rounded-xl border border-line">
                  {selected.orders.map((o) => (
                    <li key={o.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                      <Link to={`/admin/orders?open=${o.id}`} onClick={() => setSelected(null)} className="font-mono font-semibold text-forest hover:text-tea">
                        {o.id}
                      </Link>
                      <span className="text-xs text-muted">{formatDate(o.createdAt)}</span>
                      <StatusBadge status={o.status} />
                      <span className="ml-auto font-semibold tabular-nums">{money(o.total)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {selected.orders[0] && (
              <p className="text-sm text-muted">
                <span className="font-semibold text-forest">Latest address:</span> {selected.orders[0].address.house}, {selected.orders[0].address.street}, {selected.orders[0].address.city},{' '}
                {selected.orders[0].address.state} — {selected.orders[0].address.pin}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
