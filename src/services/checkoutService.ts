import { OUTLET } from '@/data/outlet';
import { priceOrder } from '@/domain/pricing';
import type { CartLine, Order, PaymentMethodId, PaymentStatus, TableSession } from '@/domain/types';
import { uid } from '@/lib/id';
import { orderRepository } from './orderRepository';

export interface PlaceOrderInput {
  lines: CartLine[];
  session: TableSession;
  method: PaymentMethodId;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  note: string;
  customerName?: string;
}

/** Application service: validates and turns a cart into a persisted order. */
export function placeOrder(input: PlaceOrderInput): Order {
  if (!input.lines.length) throw new Error('Keranjang kosong');
  if (input.session.mode === 'dine-in' && !input.session.table) throw new Error('Meja belum dipilih');
  if (input.session.mode === 'takeaway' && !input.customerName?.trim()) throw new Error('Nama pemesan wajib untuk takeaway');

  const now = new Date().toISOString();
  const id = uid('ord-');
  const order: Order = {
    id,
    number: id.slice(-6).toUpperCase(),
    createdAt: now,
    updatedAt: now,
    channel: 'customer-qr',
    serviceMode: input.session.mode,
    table: input.session.table,
    customerName: input.customerName?.trim() || undefined,
    lines: input.lines,
    note: input.note.trim(),
    pricing: priceOrder(input.lines, OUTLET),
    payment: { method: input.method, status: input.paymentStatus, reference: input.paymentReference },
    status: 'pending',
    history: [{ status: 'pending', at: now, by: 'customer' }],
  };
  return orderRepository.create(order);
}
