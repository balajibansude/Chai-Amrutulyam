import { useMemo, useSyncExternalStore } from 'react';
import { read, subscribe, type Schema } from '../services/storage';
import { summariseCart } from '../services/cartService';

/** Subscribe a component to one persisted collection. */
export function useStore<K extends keyof Schema>(key: K): Schema[K] {
  return useSyncExternalStore(
    subscribe,
    () => read(key),
    () => read(key),
  );
}

export const useSession = () => useStore('session');
export const useProducts = () => useStore('products');
export const useOrders = () => useStore('orders');
export const useSettings = () => useStore('settings');

export function useCart() {
  const cart = useStore('cart');
  const products = useStore('products');
  const settings = useStore('settings');
  return useMemo(() => summariseCart(cart, products, settings), [cart, products, settings]);
}
