import type { CartItem, Product, StoreSettings } from '../types';
import { read, update, write } from './storage';

export const MAX_QTY = 20;

export interface CartLine {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export interface CartSummary {
  lines: CartLine[];
  count: number;
  subtotal: number;
  delivery: number;
  total: number;
  remainingForFree: number;
}

export const cartService = {
  add(productId: string, quantity = 1) {
    update('cart', (cart) => {
      const existing = cart.find((c) => c.productId === productId);
      if (existing) return cart.map((c) => (c.productId === productId ? { ...c, quantity: Math.min(MAX_QTY, c.quantity + quantity) } : c));
      return [...cart, { productId, quantity: Math.min(MAX_QTY, quantity) }];
    });
  },
  setQuantity(productId: string, quantity: number) {
    if (quantity < 1) return cartService.remove(productId);
    update('cart', (cart) => cart.map((c) => (c.productId === productId ? { ...c, quantity: Math.min(MAX_QTY, quantity) } : c)));
  },
  remove(productId: string) {
    update('cart', (cart) => cart.filter((c) => c.productId !== productId));
  },
  clear() {
    write('cart', []);
  },
};

/** Pure helper — derives prices from the *current* catalogue so admin price edits apply immediately. */
export function summariseCart(cart: CartItem[], products: Product[], settings: StoreSettings): CartSummary {
  const lines: CartLine[] = cart
    .map((c) => {
      const product = products.find((p) => p.id === c.productId);
      return product ? { product, quantity: c.quantity, lineTotal: product.price * c.quantity } : null;
    })
    .filter((l): l is CartLine => l !== null);
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const delivery = subtotal === 0 || subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  return {
    lines,
    count: lines.reduce((s, l) => s + l.quantity, 0),
    subtotal,
    delivery,
    total: subtotal + delivery,
    remainingForFree: Math.max(0, settings.freeDeliveryThreshold - subtotal),
  };
}

export const readCartSummary = () => summariseCart(read('cart'), read('products'), read('settings'));
