import type { Address, Order, OrderStatus, Product, StoreSettings, User } from '../types';

export const DEMO_CREDENTIALS = {
  customer: { email: 'customer@chaiamrutulyam.com', password: 'customer123' },
  admin: { email: 'admin@chaiamrutulyam.com', password: 'admin123' },
} as const;

const seededAt = '2026-01-01T09:00:00.000Z';

export const seedUsers: User[] = [
  {
    id: 'u-admin',
    name: 'Admin',
    email: DEMO_CREDENTIALS.admin.email,
    password: DEMO_CREDENTIALS.admin.password,
    phone: '',
    role: 'admin',
    createdAt: seededAt,
    seeded: true,
  },
  {
    id: 'u-customer',
    name: 'Demo Customer',
    email: DEMO_CREDENTIALS.customer.email,
    password: DEMO_CREDENTIALS.customer.password,
    phone: '9800000001',
    role: 'customer',
    createdAt: seededAt,
    seeded: true,
  },
];

export const defaultSettings: StoreSettings = {
  storeName: 'Chai Amrutulyam',
  freeDeliveryThreshold: 599,
  deliveryFee: 40,
  whatsappNotifications: true,
  whatsappSenderLabel: 'Chai Amrutulyam (sandbox)',
};

/* ------------------------------------------------------------------ */
/* Demo orders — fictional people and addresses, generated with a     */
/* fixed seed so every reset produces the same presentation data.     */
/* ------------------------------------------------------------------ */

const DEMO_PEOPLE: { name: string; city: string; state: string; pin: string }[] = [
  { name: 'Ananya Kulkarni', city: 'Pune', state: 'Maharashtra', pin: '411001' },
  { name: 'Rohan Mehta', city: 'Mumbai', state: 'Maharashtra', pin: '400050' },
  { name: 'Priya Nair', city: 'Kochi', state: 'Kerala', pin: '682016' },
  { name: 'Arjun Reddy', city: 'Hyderabad', state: 'Telangana', pin: '500034' },
  { name: 'Meera Iyer', city: 'Chennai', state: 'Tamil Nadu', pin: '600004' },
  { name: 'Kabir Singh', city: 'New Delhi', state: 'Delhi', pin: '110017' },
  { name: 'Sneha Deshpande', city: 'Nagpur', state: 'Maharashtra', pin: '440010' },
  { name: 'Vikram Joshi', city: 'Bengaluru', state: 'Karnataka', pin: '560038' },
  { name: 'Ishita Banerjee', city: 'Kolkata', state: 'West Bengal', pin: '700019' },
  { name: 'Aditya Patil', city: 'Nashik', state: 'Maharashtra', pin: '422005' },
  { name: 'Fatima Shaikh', city: 'Ahmedabad', state: 'Gujarat', pin: '380009' },
  { name: 'Neha Gupta', city: 'Jaipur', state: 'Rajasthan', pin: '302001' },
];

const STREETS = ['MG Road', 'Station Road', 'Lake View Colony', 'Gandhi Nagar', 'Temple Street', 'Hill Road', 'Park Avenue'];

/** Small deterministic PRNG (mulberry32). */
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLOW: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export function buildDemoOrders(products: Product[], settings: StoreSettings, now = new Date()): Order[] {
  const rand = rng(20260101);
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
  const orders: Order[] = [];
  const total = 96;
  // Weight popular products so the "best sellers" chart tells a story.
  const weighted = products.flatMap((p) => Array.from({ length: p.bestseller ? 3 : 1 }, () => p));

  for (let i = 0; i < total; i++) {
    const daysAgo = Math.floor(Math.pow(rand(), 1.25) * 60);
    const created = new Date(now.getTime() - daysAgo * 86_400_000 - Math.floor(rand() * 10) * 3_600_000);
    const person = pick(DEMO_PEOPLE);
    const lines = 1 + Math.floor(rand() * 3);
    const chosen = new Map<string, number>();
    for (let l = 0; l < lines; l++) {
      const p = pick(weighted);
      chosen.set(p.id, (chosen.get(p.id) ?? 0) + 1 + Math.floor(rand() * 2));
    }
    const items = [...chosen.entries()].map(([id, quantity]) => {
      const p = products.find((x) => x.id === id)!;
      return { productId: p.id, name: p.name, price: p.price, quantity, image: p.image };
    });
    const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const delivery = subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;

    // Older orders are further along the fulfilment flow.
    let stage: number;
    if (daysAgo > 10) stage = 4;
    else if (daysAgo > 5) stage = 3 + Math.round(rand());
    else if (daysAgo > 2) stage = 1 + Math.floor(rand() * 3);
    else stage = Math.floor(rand() * 2);
    const cancelled = rand() < 0.07;

    const history = FLOW.slice(0, stage + 1).map((status, idx) => ({
      status,
      at: new Date(created.getTime() + idx * 20 * 3_600_000).toISOString(),
      by: idx === 0 ? 'Customer' : 'Store Admin',
    }));
    if (cancelled) history.push({ status: 'Cancelled', at: new Date(created.getTime() + 6 * 3_600_000).toISOString(), by: 'Store Admin' });
    const status: OrderStatus = cancelled ? 'Cancelled' : FLOW[stage];

    const address: Address = {
      house: `${10 + Math.floor(rand() * 180)}, ${pick(['Shanti', 'Sai', 'Ganga', 'Lotus', 'Krishna'])} Residency`,
      street: pick(STREETS),
      landmark: pick(['Near City Library', 'Opposite Post Office', 'Behind Central Park', '']),
      city: person.city,
      state: person.state,
      pin: person.pin,
    };
    const phone = `98${String(10000000 + Math.floor(rand() * 89999999)).slice(0, 8)}`;
    const ymd = created.toISOString().slice(2, 10).replace(/-/g, '');
    const id = `CA-${ymd}-D${String(i + 1).padStart(3, '0')}`;

    orders.push({
      id,
      userId: null,
      customer: {
        name: person.name,
        email: `${person.name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        phone,
      },
      address,
      items,
      subtotal,
      delivery,
      total: subtotal + delivery,
      payment: { method: 'cod', status: status === 'Delivered' ? 'collected' : 'pending' },
      status,
      createdAt: created.toISOString(),
      history,
      notifications: [
        {
          id: `n-${id}`,
          channel: 'whatsapp',
          event: 'order_placed',
          to: `+91 ${phone}`,
          message: `Demo: order ${id} confirmation`,
          status: 'simulated',
          provider: 'Simulated (demo seed)',
          at: created.toISOString(),
        },
      ],
      source: 'demo',
    });
  }
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
