import type { PaymentMethodId, PaymentStatus } from './types';

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  description: string;
  /** true = demo flow only; never treat as a settled transaction. */
  simulated: boolean;
}

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'pay-at-cashier',
    label: 'Bayar di kasir',
    description: 'Tunai, debit, atau QRIS di meja kasir setelah memesan.',
    simulated: false,
  },
  {
    id: 'qris-simulated',
    label: 'QRIS',
    description: 'Mode demo — kode QR tidak terhubung ke payment gateway.',
    simulated: true,
  },
];

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Belum dibayar',
  paid: 'Lunas',
  'simulated-paid': 'Lunas (simulasi)',
};
