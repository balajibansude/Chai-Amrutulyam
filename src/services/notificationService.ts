import type { NotificationRecord, Order, OrderStatus } from '../types';
import { read } from './storage';
import { uid } from '../utils/format';

/**
 * WhatsApp notification boundary — SIMULATED.
 *
 * No message leaves the browser. Each call builds the exact text that would be
 * sent and records it on the order so the admin can see what *would* happen.
 *
 * ── Integrating Meta WhatsApp Cloud API later ─────────────────────────────
 * 1. Never call Meta from the browser: the access token must stay on a server.
 *    Create a backend endpoint, e.g. POST /api/notifications/whatsapp.
 * 2. That endpoint calls:
 *      POST https://graph.facebook.com/v{version}/{PHONE_NUMBER_ID}/messages
 *      Authorization: Bearer {ACCESS_TOKEN}
 *    with the body produced by `buildCloudApiPayload` below (approved template).
 * 3. Replace `deliver()` with a fetch() to your endpoint and map the response
 *    to 'queued' | 'failed'. Use Meta webhooks to move it to delivered/read.
 */

export const WHATSAPP_PROVIDER = 'Meta WhatsApp Cloud API — not connected (simulated)';

const statusCopy: Record<OrderStatus, string> = {
  Pending: 'has been received and is awaiting confirmation',
  Confirmed: 'is confirmed and will be blended for you shortly',
  Processing: 'is being carefully packed',
  Shipped: 'is on its way to you',
  Delivered: 'has been delivered — enjoy your chai!',
  Cancelled: 'has been cancelled. Reply to this message if you need help',
};

export function composeMessage(order: Order, event: NotificationRecord['event']) {
  const first = order.customer.name.split(' ')[0];
  if (event === 'order_placed') {
    const items = order.items.map((i) => `${i.quantity} × ${i.name}`).join(', ');
    return `Namaste ${first}! 🍵 Thank you for ordering from Chai Amrutulyam. Order ${order.id} (${items}) totalling ₹${order.total} ${statusCopy.Pending}. Payment: Cash on Delivery.`;
  }
  return `Hi ${first}, your Chai Amrutulyam order ${order.id} ${statusCopy[order.status]}.`;
}

/** Shape of a Cloud API template message — ready for a server-side sender. */
export function buildCloudApiPayload(order: Order, event: NotificationRecord['event']) {
  return {
    messaging_product: 'whatsapp',
    to: `91${order.customer.phone}`,
    type: 'template',
    template: {
      name: event === 'order_placed' ? 'order_confirmation' : 'order_status_update',
      language: { code: 'en' },
      components: [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: order.customer.name.split(' ')[0] },
            { type: 'text', text: order.id },
            { type: 'text', text: event === 'order_placed' ? `₹${order.total}` : order.status },
          ],
        },
      ],
    },
  };
}

async function deliver(_payload: ReturnType<typeof buildCloudApiPayload>): Promise<'simulated' | 'queued' | 'failed'> {
  // Simulate network latency. Replace with: await fetch('/api/notifications/whatsapp', {...})
  await new Promise((r) => setTimeout(r, 450));
  return 'simulated';
}

export const notificationService = {
  isEnabled: () => read('settings').whatsappNotifications,

  async notify(order: Order, event: NotificationRecord['event']): Promise<NotificationRecord | null> {
    if (!notificationService.isEnabled()) return null;
    const status = await deliver(buildCloudApiPayload(order, event));
    return {
      id: uid('n'),
      channel: 'whatsapp',
      event,
      to: `+91 ${order.customer.phone}`,
      message: composeMessage(order, event),
      status,
      provider: WHATSAPP_PROVIDER,
      at: new Date().toISOString(),
    };
  },
};
