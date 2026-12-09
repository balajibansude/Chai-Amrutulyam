import { useSyncExternalStore } from 'react';

/** Ephemeral (non-persisted) UI state shared across the tree: drawers, overlays and toasts. */

export interface Toast {
  id: number;
  title: string;
  description?: string;
  image?: string;
  tone?: 'success' | 'info' | 'error';
}

interface UIState {
  cartOpen: boolean;
  searchOpen: boolean;
  menuOpen: boolean;
  toasts: Toast[];
  /** Increments on every add-to-cart so the bag icon can play its bump animation. */
  cartPulse: number;
}

let state: UIState = { cartOpen: false, searchOpen: false, menuOpen: false, toasts: [], cartPulse: 0 };
const listeners = new Set<() => void>();

function set(patch: Partial<UIState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

let toastId = 0;

export const ui = {
  openCart: () => set({ cartOpen: true, searchOpen: false, menuOpen: false }),
  closeCart: () => set({ cartOpen: false }),
  openSearch: () => set({ searchOpen: true, cartOpen: false, menuOpen: false }),
  closeSearch: () => set({ searchOpen: false }),
  toggleMenu: () => set({ menuOpen: !state.menuOpen }),
  closeMenu: () => set({ menuOpen: false }),
  pulseCart: () => set({ cartPulse: state.cartPulse + 1 }),
  toast(t: Omit<Toast, 'id'>) {
    const id = ++toastId;
    set({ toasts: [...state.toasts.slice(-2), { ...t, id }] });
    window.setTimeout(() => ui.dismiss(id), 3800);
  },
  dismiss: (id: number) => set({ toasts: state.toasts.filter((t) => t.id !== id) }),
};

export function useUI<T>(selector: (s: UIState) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => selector(state),
    () => selector(state),
  );
}
