import { ArrowUpRight, CircleCheck, Hourglass, IndianRupee, ShoppingBag, Users } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { KpiCard, Panel, SourceTag, chartTooltip } from '../../components/admin/AdminUI';
import { STATUS_STYLES, StatusBadge } from '../../components/common/StatusBadge';
import { useAdmin } from '../../layouts/AdminLayout';
import { useProducts, useStore } from '../../hooks/useStore';
import { buildCustomers, dailySeries, kpis, productPerformance, statusDistribution } from '../../utils/analytics';
import { compactMoney, money, relativeTime } from '../../utils/format';

export default function Overview() {
  const { orders, includeDemo } = useAdmin();
  const users = useStore('users');
  const products = useProducts();
  const customers = useMemo(() => buildCustomers(users, orders), [users, orders]);
  const k = useMemo(() => kpis(orders, customers.length), [orders, customers.length]);
  const series = useMemo(() => dailySeries(orders, 30), [orders]);
  const status = useMemo(() => statusDistribution(orders), [orders]);
  const top = useMemo(() => productPerformance(orders).slice(0, 5), [orders]);
  const live = orders.filter((o) => o.source === 'live').length;
  const hour = new Date().getHours();
  const maxQty = top[0]?.quantity ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-display text-4xl text-forest">Good {hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}.</p>
          <p className="text-sm text-muted">
            Here’s how the tea house is doing. {includeDemo ? `${orders.length - live} demo + ${live} live orders included.` : `${live} live orders.`}
          </p>
        </div>
        <Link to="/admin/orders?status=Pending" className="btn btn-primary self-start py-2.5 text-xs sm:self-auto">
          Review pending orders <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard index={0} accent label="Total revenue" value={k.revenue} format={(n) => money(Math.round(n))} icon={IndianRupee} sub={`Avg. order ${money(k.aov)}`} />
        <KpiCard index={1} label="Total orders" value={k.orders} icon={ShoppingBag} sub={`${live} live · ${k.orders - live} demo`} />
        <KpiCard index={2} label="Pending orders" value={k.pending} icon={Hourglass} sub={`${k.inProgress} more in progress`} />
        <KpiCard index={3} label="Completed" value={k.completed} icon={CircleCheck} sub={`${k.cancelled} cancelled`} />
        <KpiCard index={4} label="Customers" value={k.customers} icon={Users} sub={`${customers.filter((c) => c.registered).length} registered`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Revenue · last 30 days" description="Excludes cancelled orders" className="xl:col-span-2" delay={0.15}>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: -10, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#245B43" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#245B43" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e2d8c5" strokeDasharray="3 6" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5f6a62' }} tickLine={false} axisLine={false} interval={4} />
                <YAxis tick={{ fontSize: 11, fill: '#5f6a62' }} tickLine={false} axisLine={false} tickFormatter={(v: number) => compactMoney(v)} width={56} />
                <Tooltip {...chartTooltip} formatter={(v) => [money(Number(v)), 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#173F32" strokeWidth={2.2} fill="url(#rev)" animationDuration={1400} activeDot={{ r: 5, fill: '#C99A43', stroke: '#fff', strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Order status" description="Distribution of all orders" delay={0.2}>
          {status.length ? (
            <div className="flex flex-col items-center">
              <div className="relative h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={status} dataKey="count" nameKey="status" innerRadius={62} outerRadius={90} paddingAngle={2} stroke="none" animationDuration={1200}>
                      {status.map((s) => (
                        <Cell key={s.status} fill={STATUS_STYLES[s.status].color} />
                      ))}
                    </Pie>
                    <Tooltip {...chartTooltip} cursor={false} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                  <div>
                    <p className="font-display text-4xl text-forest">{orders.length}</p>
                    <p className="text-[10px] tracking-[0.18em] text-muted uppercase">orders</p>
                  </div>
                </div>
              </div>
              <ul className="mt-4 grid w-full grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {status.map((s) => (
                  <li key={s.status} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-muted">
                      <span className="h-2 w-2 rounded-full" style={{ background: STATUS_STYLES[s.status].color }} />
                      {s.status}
                    </span>
                    <span className="font-semibold text-forest tabular-nums">{s.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-muted">No orders yet.</p>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel
          title="Recent orders"
          className="xl:col-span-2"
          delay={0.25}
          action={
            <Link to="/admin/orders" className="link-line text-xs font-semibold text-forest">
              View all
            </Link>
          }
        >
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[560px]">
              <thead className="table-head border-y border-line bg-cream/40">
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th className="!text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.slice(0, 6).map((o) => (
                  <tr key={o.id} className="table-row transition hover:bg-cream/40">
                    <td>
                      <Link to={`/admin/orders?open=${o.id}`} className="font-mono text-[13px] font-semibold text-forest hover:text-tea">
                        {o.id}
                      </Link>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted">
                        {relativeTime(o.createdAt)} <SourceTag source={o.source} />
                      </div>
                    </td>
                    <td>
                      <p className="font-medium text-forest">{o.customer.name}</p>
                      <p className="text-xs text-muted">{o.address.city}</p>
                    </td>
                    <td>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="text-right font-semibold tabular-nums">{money(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Top blends" description={`By units sold · ${products.length} products in catalogue`} delay={0.3}>
          <ul className="space-y-4">
            {top.map((p, i) => {
              const prod = products.find((x) => x.id === p.id);
              return (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="w-4 font-display text-lg text-gold italic">{i + 1}</span>
                  {prod && <img src={prod.image} alt="" className="h-10 w-10 rounded-lg object-cover" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-forest">{p.name}</span>
                      <span className="shrink-0 text-xs text-muted tabular-nums">{p.quantity} units</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream">
                      <div className="h-full rounded-full bg-gradient-to-r from-tea to-gold transition-[width] duration-1000" style={{ width: `${(p.quantity / maxQty) * 100}%` }} />
                    </div>
                  </div>
                </li>
              );
            })}
            {!top.length && <p className="py-10 text-center text-sm text-muted">Sales will appear here.</p>}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
