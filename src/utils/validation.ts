export type Errors<T> = Partial<Record<keyof T, string>>;

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isIndianMobile = (v: string) => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, '').replace(/^(\+91|0)/, ''));
export const isPin = (v: string) => /^[1-9]\d{5}$/.test(v.trim());

export const normaliseMobile = (v: string) => v.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '');

export function required(v: string, label: string) {
  return v.trim() ? undefined : `${label} is required`;
}
