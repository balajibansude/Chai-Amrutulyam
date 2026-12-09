import { useSyncExternalStore } from 'react';

/** Admin-only preference: include seeded demo orders in dashboards. Persisted per browser. */
const KEY = 'chai-amrutulyam:v2:admin-include-demo';
const listeners = new Set<() => void>();

function get(): boolean {
  try {
    return localStorage.getItem(KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setIncludeDemo(v: boolean) {
  try {
    localStorage.setItem(KEY, String(v));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function useIncludeDemo() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    get,
    get,
  );
}
