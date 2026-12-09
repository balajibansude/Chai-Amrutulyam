import type { Address, CustomerDetails, Order, OrderStatus, PaymentMethod } from '../types';
import { read, update } from './storage';
import { readCartSummary } from './cartService';
import { notificationService } from './notificationService';
import { paymentService } from './paymentService';

function generateOrderId(date = new Date()) {
  const ymd = date.toISOString().slice(2, 10).replace(/-/g, '');
  const existing = new Set(read('orders').map((o) => o.id));
  let id: string;
  do {
    id = `CA-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
  } while (existing.has(id));
  return id;
}

function attachNotification(orderId: string, order: Order, event: 'order_placed' | 'status_update') {
  void notificationService.notify(order, event).then((record) => {
    if (!record) return;
    update('orders', (orders) => orders.map((o) => (o.id === orderId ? { ...o, notifications: [...o.notifications, record] } : o)));
  });
}

export const orderService = {
  list: () => read('orders'),
  byId: (id: string) => read('orders').find((o) => o.id === id),
  forUser: (userId: string, email: string) =>
    read('orders').filter((o) => o.userId === userId || o.customer.email.toLowerCase() === email.toLowerCase()),

  async place(input: { customer: CustomerDetails; address: Address; payment: PaymentMethod }): Promise<Order> {
    const summary = readCartSummary();
    if (!summary.lines.length) throw new Error('Your bag is empty.');
    const unavailable = summary.lines.find((l) => !l.product.available);
    if (unavailable) throw new Error(`${unavailable.product.name} is currently unavailable. Please remove it to continue.`);
    if (!paymentService.isAvailable(input.payment)) throw new Error('This payment method is not available yet.');
    const payment = await paymentService.process(input.payment, summary.total);
    if (!payment.ok) throw new Error(payment.message);

    const now = new Date();
    const order: Order = {
      id: generateOrderId(now),
      userId: read('session')?.id ?? null,
      customer: input.customer,
      address: input.address,
      items: summary.lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        price: l.product.price,
        quantity: l.quantity,
        image: l.product.image,
      })),
      subtotal: summary.subtotal,
      delivery: summary.delivery,
      total: summary.total,
      payment: { method: input.payment, status: payment.status },
      status: 'Pending',
      createdAt: now.toISOString(),
      history: [{ status: 'Pending', at: now.toISOString(), by: 'Customer', note: 'Order placed on website' }],
      notifications: [],
      source: 'live',
    };
    update('orders', (orders) => [order, ...orders]);
    update('cart', () => []);
    attachNotification(order.id, order, 'order_placed');
    return order;
  },

  updateStatus(id: string, status: OrderStatus, note?: string) {
    let updated: Order | undefined;
    update('orders', (orders) =>
      orders.map((o) => {
        if (o.id !== id || o.status === status) return o;
        updated = {
          ...o,
          status,
          payment: status === 'Delivered' && o.payment.method === 'cod' ? { ...o.payment, status: 'collected' } : o.payment,
          history: [...o.history, { status, at: new Date().toISOString(), by: 'Store Admin', note: note?.trim() || undefined }],
        };
        return updated;
      }),
    );
    if (updated) attachNotification(id, updated, 'status_update');
  },

  resendNotification(id: string) {
    const order = orderService.byId(id);
    if (order) attachNotification(id, order, order.status === 'Pending' ? 'order_placed' : 'status_update');
  },
};
