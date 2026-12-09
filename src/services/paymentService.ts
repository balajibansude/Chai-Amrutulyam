import type { PaymentMethod } from '../types';

/**
 * Payment boundary.
 *
 * Cash on Delivery is fully functional. Online payment is intentionally
 * disabled ("Coming soon"). To add a gateway (Razorpay, Cashfree, Stripe…):
 *   1. Create the gateway order on your server and return its id.
 *   2. Open the gateway's checkout in `startOnlinePayment`.
 *   3. Verify the signature server-side before marking the order paid.
 */

export interface PaymentOption {
  id: PaymentMethod;
  label: string;
  description: string;
  available: boolean;
}

export const paymentOptions: PaymentOption[] = [
  { id: 'cod', label: 'Cash on Delivery', description: 'Pay in cash or UPI when your tea arrives.', available: true },
  { id: 'online', label: 'Online Payment', description: 'Cards, UPI and net banking — coming soon.', available: false },
];

export interface PaymentResult {
  ok: boolean;
  status: 'pending' | 'paid';
  message: string;
}

export const paymentService = {
  isAvailable: (method: PaymentMethod) => paymentOptions.some((o) => o.id === method && o.available),

  async process(method: PaymentMethod, _amount: number): Promise<PaymentResult> {
    if (method === 'cod') return { ok: true, status: 'pending', message: 'Payment will be collected on delivery.' };
    return paymentService.startOnlinePayment();
  },

  async startOnlinePayment(): Promise<PaymentResult> {
    return { ok: false, status: 'pending', message: 'Online payment is coming soon. Please choose Cash on Delivery.' };
  },
};
