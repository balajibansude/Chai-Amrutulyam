import { seedProducts } from '../data/products';
import { buildDemoOrders, defaultSettings, seedUsers } from '../data/seed';
import type { CartItem, Order, Product, SessionUser, StoreSettings, User } from '../types';

/**
 * Centralised LocalStorage persistence.
 *
 * Every read goes through an in-memory cache so React's useSyncExternalStore
 * receives stable references, and every write notifies subscribers (including
 * other tabs via the `storage` event). Swap this module for API calls when a
 * backend is introduced — the rest of the app only talks to the services.
 */

const PREFIX = 'chai-amrutulyam:v2:';

export const KEYS = {
  users: 'users',
  session: 'session',
  products: 'products',
  orders: 'orders',
  cart: 'cart',
  settings: 'settings',
  initialised: 'initialised',
} as const;

export interface Schema {
  users: User[];
  session: SessionUser | null;
  products: Product[];
  orders: Order[];
  cart: CartItem[];
  settings: StoreSettings;
  initialised: string | null;
}

type Key = keyof Schema;
type Listener = () => void;

const cache = new Map<Key, unknown>();
const listeners = new Set<Listener>();

const fallbacks: { [K in Key]: () => Schema[K] } = {
  users: () => seedUsers,
  session: () => null,
  products: () => seedProducts,
  orders: () => [],
  cart: () => [],
  settings: () => defaultSettings,
  initialised: () => null,
};

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* Storage full or blocked (private mode). The in-memory cache still works for this visit. */
  }
}

export function read<K extends Key>(key: K): Schema[K] {
  if (cache.has(key)) return cache.get(key) as Schema[K];
  const raw = safeGet(PREFIX + key);
  let value: Schema[K];
  try {
    value = raw ? (JSON.parse(raw) as Schema[K]) : fallbacks[key]();
  } catch {
    value = fallbacks[key]();
  }
  cache.set(key, value);
  return value;
}

export function write<K extends Key>(key: K, value: Schema[K]) {
  cache.set(key, value);
  safeSet(PREFIX + key, value === null ? null : JSON.stringify(value));
  emit();
}

export function update<K extends Key>(key: K, fn: (current: Schema[K]) => Schema[K]) {
  write(key, fn(read(key)));
}

function emit() {
  listeners.forEach((l) => l());
}

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Keep multiple open tabs (e.g. storefront + admin) in sync.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith(PREFIX)) return;
    cache.delete(e.key.slice(PREFIX.length) as Key);
    emit();
  });
}

/** Seed demo data only when this browser has never been initialised. */
export function initialiseStorage() {
  if (read('initialised')) return;
  const products = read('products');
  const settings = read('settings');
  write('users', read('users'));
  write('products', products);
  write('settings', settings);
  write('orders', [...read('orders').filter((o) => o.source === 'live'), ...buildDemoOrders(products, settings)]);
  write('initialised', new Date().toISOString());
}

/**
 * Wipe every key and re-seed: catalogue, demo accounts, demo orders. Live orders are removed too.
 * `keepSession` keeps the current user signed in (used from the admin Settings screen).
 */
export function resetDemoData({ keepSession = false }: { keepSession?: boolean } = {}) {
  const session = keepSession ? read('session') : null;
  (Object.keys(KEYS) as Key[]).forEach((k) => {
    safeSet(PREFIX + k, null);
    cache.delete(k);
  });
  if (session && read('users').some((u) => u.id === session.id)) {
    cache.set('session', session);
    safeSet(PREFIX + 'session', JSON.stringify(session));
  }
  initialiseStorage();
  emit();
}
