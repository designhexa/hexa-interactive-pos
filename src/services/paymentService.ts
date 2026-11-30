import type { PaymentMethodId, PaymentStatus } from '@/domain/types';
import { uid } from '@/lib/id';

export interface PaymentIntent {
  method: PaymentMethodId;
  amount: number;
  reference: string;
  /** Payload to render as QR. For the simulation it is NOT a valid QRIS string. */
  qrPayload?: string;
  simulated: boolean;
}

/**
 * SIMULATED payment provider. A production implementation calls the backend,
 * which creates a QRIS charge with a licensed PJP (e.g. Midtrans/Xendit) and
 * receives the settlement via a signed webhook. The browser must never be the
 * source of truth for "paid".
 */
export const paymentService = {
  async createIntent(method: PaymentMethodId, amount: number): Promise<PaymentIntent> {
    const reference = uid('PAY-').toUpperCase();
    if (method === 'qris-simulated') {
      return { method, amount, reference, simulated: true, qrPayload: `SIMULATION-ONLY|${reference}|${amount}` };
    }
    return { method, amount, reference, simulated: false };
  },

  /** Demo only: pretend the customer finished paying in their banking app. */
  async simulateSettlement(intent: PaymentIntent): Promise<PaymentStatus> {
    if (!intent.simulated) throw new Error('Only simulated intents can be settled client-side');
    await new Promise((r) => setTimeout(r, 900));
    return 'simulated-paid';
  },
};
