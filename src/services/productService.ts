import type { Product } from '../types';
import { read, update } from './storage';
import { uid } from '../utils/format';

/** Product catalogue adapter. Replace the storage calls with REST/GraphQL when a backend exists. */
export const productService = {
  list: () => read('products'),
  byId: (id: string) => read('products').find((p) => p.id === id),
  bySlug: (slug: string) => read('products').find((p) => p.slug === slug),

  search(products: Product[], query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.tagline, p.category, p.description, ...p.notes, ...p.ingredients].some((f) => f.toLowerCase().includes(q)),
    );
  },

  save(product: Product) {
    update('products', (all) => (all.some((p) => p.id === product.id) ? all.map((p) => (p.id === product.id ? product : p)) : [...all, product]));
  },

  create(input: Omit<Product, 'id' | 'slug' | 'createdAt'>) {
    const slugBase = input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const product: Product = { ...input, id: uid('p'), slug: `${slugBase}-${Date.now().toString(36).slice(-4)}`, createdAt: new Date().toISOString() };
    productService.save(product);
    return product;
  },

  remove(id: string) {
    update('products', (all) => all.filter((p) => p.id !== id));
    update('cart', (cart) => cart.filter((c) => c.productId !== id));
  },

  toggleAvailability(id: string) {
    update('products', (all) => all.map((p) => (p.id === id ? { ...p, available: !p.available } : p)));
  },
};
