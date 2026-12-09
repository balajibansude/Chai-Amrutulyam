import { useCallback } from 'react';
import { cartService } from '../services/cartService';
import type { Product } from '../types';
import { ui } from './useUI';

/** Adds a product, bumps the bag icon and shows a toast with a shortcut to the bag. */
export function useAddToCart() {
  return useCallback((product: Product, quantity = 1) => {
    if (!product.available) {
      ui.toast({ title: 'Currently unavailable', description: `${product.name} will be back soon.`, tone: 'error' });
      return false;
    }
    cartService.add(product.id, quantity);
    ui.pulseCart();
    ui.toast({
      title: 'Added to your bag',
      description: `${quantity > 1 ? `${quantity} × ` : ''}${product.name}`,
      image: product.image,
      tone: 'success',
    });
    return true;
  }, []);
}
