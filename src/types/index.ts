export type Role = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Demo only — never store plain passwords in a real application. */
  password: string;
  phone: string;
  role: Role;
  createdAt: string;
  /** True for accounts created by the demo seed rather than a real registration. */
  seeded?: boolean;
}

/** Session payload kept in storage — deliberately excludes the password. */
export type SessionUser = Omit<User, 'password'>;

export type ProductCategory = 'Black Tea' | 'Masala & Spiced' | 'Flavoured' | 'Green & Light';

export interface TastingNote {
  label: string;
  /** 1–5 intensity */
  value: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  story: string;
  price: number;
  weight: string;
  category: ProductCategory;
  rating: number;
  reviews: number;
  image: string;
  imageAlt: string;
  hoverImage: string;
  badge?: string;
  available: boolean;
  bestseller: boolean;
  origin: string;
  notes: string[];
  ingredients: string[];
  brewing: { water: string; time: string; serve: string };
  profile: TastingNote[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Address {
  house: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  pin: string;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

export const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PaymentMethod = 'cod' | 'online';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface StatusEvent {
  status: OrderStatus;
  at: string;
  note?: string;
  by?: string;
}

export type NotificationStatus = 'simulated' | 'queued' | 'failed';

export interface NotificationRecord {
  id: string;
  channel: 'whatsapp';
  event: 'order_placed' | 'status_update';
  to: string;
  message: string;
  status: NotificationStatus;
  provider: string;
  at: string;
}

export interface Order {
  id: string;
  userId: string | null;
  customer: CustomerDetails;
  address: Address;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  payment: { method: PaymentMethod; status: 'pending' | 'paid' | 'collected' };
  status: OrderStatus;
  createdAt: string;
  history: StatusEvent[];
  notifications: NotificationRecord[];
  /** 'demo' = generated seed data for presentations, 'live' = placed through the storefront. */
  source: 'demo' | 'live';
}

export interface StoreSettings {
  storeName: string;
  freeDeliveryThreshold: number;
  deliveryFee: number;
  whatsappNotifications: boolean;
  whatsappSenderLabel: string;
}
