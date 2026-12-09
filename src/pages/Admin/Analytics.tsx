import { IndianRupee, Receipt, ShoppingBag, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { KpiCard, Panel, chartTooltip } from '../../components/admin/AdminUI';
import { STATUS_STYLES } from '../../components/common/StatusBadge';
import { useAdmin } from '../../layouts/AdminLayout';
import { cityBreakdown, dailySeries, kpis, productPerformance, statusDistribution } from '../../utils/analytics';
import { compactMoney, cx, money } from '../../utils/format';

const RANGES = [7, 30, 60] as const;

export default function Analytics() {
  const { orders, includeDemo } = useAdmin();
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const since = Date.now() - range * 86_400_000;
  const inRange = useMemo(() => orders.filter((o) => new Date(o.createdAt).getTime() >= since), [orders, since]);
  const k = kpis(inRange, 0);
  const series = useMemo(() => dailySeries(orders, range), [orders, range]);
  const status = useMemo(() => statusDistribution(inRange), [inRange]);
  const products = useMemo(() => productPerformance(inRange), [inRange]);
  const cities = useMemo(() => cityBreakdown(inRange).slice(0, 6), [inRange]);
  const tick = range === 7 ? 0 : range === 30 ? 4 : 9;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-sm text-muted">
          {includeDemo ? 'Live orders shown in gold, seeded demo orders in green.' : 'Live orders only.'}
        </p>
        <div className="flex rounded-full border border-line bg-white p-1" role="tablist" aria-label="Date range">
          {RANGES.map((r) => (
            <button key={r} role="tab" aria-selected={range === r} onClick={() => setRange(r)} className={cx('rounded-full px-4 py-1.5 text-xs font-semibold transition', range === r ? 'bg-forest text-ivory' : 'text-forest hover:bg-cream')}>
              {r} days
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard index={0} accent label="Revenue" value={k.revenue} format={(n) => money(Math.round(n))} icon={IndianRupee} sub={`Last ${range} days`} />
        <KpiCard index={1} label="Orders" value={k.orders} icon={ShoppingBag} sub={`${inRange.filter((o) => o.source === 'live').length} live`} />
        <KpiCard index={2} label="Avg. order value" value={k.aov} format={(n) => money(Math.round(n))} icon={Receipt} />
        <KpiCard index={3} label="Cancelled" value={k.cancelled} icon={XCircle} sub={k.orders ? `${Math.round((k.cancelled / k.orders) * 100)}% of orders` : '—'} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Revenue over time" description="Daily revenue, excluding cancellations" delay={0.1}>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: -10, right: 6, top: 6 }}>
                <defs>
                  <linearGradient id="a-demo" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#245B43" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#245B43" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="a-live" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C99A43" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="#C99A43" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e2d8c5" strokeDasharray="3 6" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5f6a62' }} tickLine={false} axisLine={false} interval={tick} />
                <YAxis tick={{ fontSize: 11, fill: '#5f6a62' }} tickLine={false} axisLine={false} tickFormatter={(v: number) => compactMoney(v)} width={56} />
                <Tooltip {...chartTooltip} formatter={(v, name) => [money(Number(v)), name === 'demoRevenue' ? 'Demo' : 'Live']} />
                {includeDemo && <Area type="monotone" dataKey="demoRevenue" stroke="#245B43" strokeWidth={2} fill="url(#a-demo)" animationDuration={1300} />}
                <Area type="monotone" dataKey="liveRevenue" stroke="#C99A43" strokeWidth={2} fill="url(#a-live)" animationDuration={1300} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Orders over time" description="Number of orders per day" delay={0.15}>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ left: -24, right: 6, top: 6 }}>
                <CartesianGrid stroke="#e2d8c5" strokeDasharray="3 6" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#5f6a62' }} tickLine={false} axisLine={false} interval={tick} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5f6a62' }} tickLine={false} axisLine={false} />
                <Tooltip {...chartTooltip} cursor={{ fill: 'rgba(201,154,67,0.08)' }} formatter={(v, name) => [v, name === 'demoOrders' ? 'Demo' : 'Live']} />
                {includeDemo && <Bar dataKey="demoOrders" stackId="o" fill="#245B43" radius={[0, 0, 0, 0]} animationDuration={1100} />}
                <Bar dataKey="liveOrders" stackId="o" fill="#C99A43" radius={[4, 4, 0, 0]} animationDuration={1100} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Order status distribution" delay={0.2}>
          <div className="h-[280px]">
            {status.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={status} dataKey="count" nameKey="status" innerRadius={70} outerRadius={105} paddingAngle={2} stroke="none" animationDuration={1200}>
                    {status.map((s) => (
                      <Cell key={s.status} fill={STATUS_STYLES[s.status].color} />
                    ))}
                  </Pie>
                  <Tooltip {...chartTooltip} cursor={false} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="grid h-full place-items-center text-sm text-muted">No orders in this range.</p>
            )}
          </div>
        </Panel>

        <Panel title="Best-selling products" description="Units sold in range" delay={0.25}>
          <div className="h-[280px]">
            {products.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={products} layout="vertical" margin={{ left: 0, right: 16 }}>
                  <CartesianGrid stroke="#e2d8c5" strokeDasharray="3 6" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#5f6a62' }} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 11, fill: '#173F32' }} tickLine={false} axisLine={false} />
                  <Tooltip {...chartTooltip} cursor={{ fill: 'rgba(201,154,67,0.08)' }} formatter={(v, n) => (n === 'quantity' ? [`${v} units`, 'Sold'] : [money(Number(v)), 'Revenue'])} />
                  <Bar dataKey="quantity" fill="#173F32" radius={[0, 6, 6, 0]} animationDuration={1200} barSize={16}>
                    {products.map((_, i) => (
                      <Cell key={i} fill={i === 0 ? '#C99A43' : '#173F32'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="grid h-full place-items-center text-sm text-muted">No sales in this range.</p>
            )}
          </div>
        </Panel>
      </div>

      <Panel title="Revenue by city" description="Top destinations in range" delay={0.3}>
        {cities.length ? (
          <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
            {cities.map((c) => (
              <li key={c.city}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-forest">{c.city}</span>
                  <span className="tabular-nums text-muted">{money(c.revenue)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-cream">
                  <div className="h-full rounded-full bg-gradient-to-r from-tea to-gold" style={{ width: `${(c.revenue / cities[0].revenue) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-sm text-muted">No data yet.</p>
        )}
      </Panel>
    </div>
  );
}
