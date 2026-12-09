import type { Order, OrderStatus, User } from '../types';
import { ORDER_STATUSES } from '../types';

export const isRevenueOrder = (o: Order) => o.status !== 'Cancelled';

export function kpis(orders: Order[], customers: number) {
  const valid = orders.filter(isRevenueOrder);
  const revenue = valid.reduce((s, o) => s + o.total, 0);
  return {
    revenue,
    orders: orders.length,
    pending: orders.filter((o) => o.status === 'Pending').length,
    inProgress: orders.filter((o) => ['Confirmed', 'Processing', 'Shipped'].includes(o.status)).length,
    completed: orders.filter((o) => o.status === 'Delivered').length,
    cancelled: orders.filter((o) => o.status === 'Cancelled').length,
    customers,
    aov: valid.length ? Math.round(revenue / valid.length) : 0,
  };
}

const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** One bucket per day for the last `days` days, split into live and demo revenue. */
export function dailySeries(orders: Order[], days: number) {
  const now = new Date();
  const buckets = new Map<string, { date: string; label: string; revenue: number; liveRevenue: number; demoRevenue: number; orders: number; liveOrders: number; demoOrders: number }>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    buckets.set(dayKey(d), {
      date: dayKey(d),
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      revenue: 0,
      liveRevenue: 0,
      demoRevenue: 0,
      orders: 0,
      liveOrders: 0,
      demoOrders: 0,
    });
  }
  for (const o of orders) {
    const b = buckets.get(dayKey(new Date(o.createdAt)));
    if (!b) continue;
    b.orders++;
    if (o.source === 'live') b.liveOrders++;
    else b.demoOrders++;
    if (isRevenueOrder(o)) {
      b.revenue += o.total;
      if (o.source === 'live') b.liveRevenue += o.total;
      else b.demoRevenue += o.total;
    }
  }
  return [...buckets.values()];
}

export function statusDistribution(orders: Order[]) {
  return ORDER_STATUSES.map((status: OrderStatus) => ({ status, count: orders.filter((o) => o.status === status).length })).filter((d) => d.count > 0);
}

export function productPerformance(orders: Order[]) {
  const map = new Map<string, { name: string; quantity: number; revenue: number }>();
  for (const o of orders.filter(isRevenueOrder))
    for (const it of o.items) {
      const cur = map.get(it.productId) ?? { name: it.name, quantity: 0, revenue: 0 };
      cur.quantity += it.quantity;
      cur.revenue += it.quantity * it.price;
      map.set(it.productId, cur);
    }
  return [...map.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.quantity - a.quantity);
}

export function cityBreakdown(orders: Order[]) {
  const map = new Map<string, number>();
  for (const o of orders.filter(isRevenueOrder)) map.set(o.address.city, (map.get(o.address.city) ?? 0) + o.total);
  return [...map.entries()].map(([city, revenue]) => ({ city, revenue })).sort((a, b) => b.revenue - a.revenue);
}

export interface CustomerRow {
  key: string;
  name: string;
  email: string;
  phone: string;
  registered: boolean;
  joined: string | null;
  orders: Order[];
  spent: number;
  lastOrder: string | null;
  source: 'live' | 'demo' | 'account';
}

/** Merge registered accounts with people who have ordered (demo or guest). */
export function buildCustomers(users: User[], orders: Order[]): CustomerRow[] {
  const rows = new Map<string, CustomerRow>();
  for (const u of users.filter((u) => u.role === 'customer'))
    rows.set(u.email.toLowerCase(), {
      key: u.email.toLowerCase(),
      name: u.name,
      email: u.email,
      phone: u.phone,
      registered: true,
      joined: u.createdAt,
      orders: [],
      spent: 0,
      lastOrder: null,
      source: 'account',
    });
  for (const o of orders) {
    const key = o.customer.email.toLowerCase();
    const row =
      rows.get(key) ??
      ({ key, name: o.customer.name, email: o.customer.email, phone: o.customer.phone, registered: false, joined: null, orders: [], spent: 0, lastOrder: null, source: o.source } as CustomerRow);
    row.orders.push(o);
    if (isRevenueOrder(o)) row.spent += o.total;
    if (!row.phone) row.phone = o.customer.phone;
    if (!row.lastOrder || o.createdAt > row.lastOrder) row.lastOrder = o.createdAt;
    if (row.source !== 'account' && o.source === 'live') row.source = 'live';
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => (b.lastOrder ?? b.joined ?? '').localeCompare(a.lastOrder ?? a.joined ?? ''));
}
