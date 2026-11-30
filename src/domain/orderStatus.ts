import type { OrderStatus } from './types';

/** Linear kitchen workflow. Cancel is a side exit available before "ready". */
export const STATUS_FLOW: OrderStatus[] = ['pending', 'preparing', 'ready', 'completed'];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Menunggu',
  preparing: 'Diproses',
  ready: 'Siap disajikan',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

export const STATUS_CUSTOMER_COPY: Record<OrderStatus, string> = {
  pending: 'Pesanan masuk dan menunggu konfirmasi barista.',
  preparing: 'Barista sedang meracik pesananmu.',
  ready: 'Pesanan siap! Segera diantar ke mejamu.',
  completed: 'Selamat menikmati. Terima kasih sudah mampir!',
  cancelled: 'Pesanan dibatalkan. Silakan hubungi kasir.',
};

export function nextStatus(status: OrderStatus): OrderStatus | null {
  const i = STATUS_FLOW.indexOf(status);
  return i >= 0 && i < STATUS_FLOW.length - 1 ? STATUS_FLOW[i + 1] : null;
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  if (to === 'cancelled') return from === 'pending' || from === 'preparing';
  return nextStatus(from) === to;
}

export const isActive = (s: OrderStatus) => s !== 'completed' && s !== 'cancelled';

export const progressOf = (s: OrderStatus) =>
  s === 'cancelled' ? 0 : (STATUS_FLOW.indexOf(s) + 1) / STATUS_FLOW.length;
