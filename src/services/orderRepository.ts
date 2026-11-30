import { canTransition } from '@/domain/orderStatus';
import type { Order, OrderStatus, PaymentStatus } from '@/domain/types';
import { readJSON, writeJSON } from '@/lib/storage';
import { migrateLegacyOrders } from './legacyMigration';

/**
 * Order persistence boundary. UI code only talks to this interface, so the
 * local implementation below can be swapped for an HTTP + WebSocket/SSE
 * client (Phase 2) without touching features.
 */
export interface OrderRepository {
  list(): Order[];
  get(id: string): Order | undefined;
  create(order: Order): Order;
  updateStatus(id: string, status: OrderStatus, by?: 'staff' | 'system'): Order;
  updatePayment(id: string, status: PaymentStatus): Order;
  subscribe(listener: (orders: Order[]) => void): () => void;
}

const KEY = 'hexa.orders.v2';
const LEGACY_KEY = 'orders';
const CHANNEL = 'hexa-orders';

/**
 * SIMULATED BACKEND: localStorage + BroadcastChannel.
 * "Real-time" works across tabs/windows of the same browser (e.g. customer
 * tab + cashier tab), not across devices.
 */
export class LocalOrderRepository implements OrderRepository {
  private orders: Order[];
  private listeners = new Set<(orders: Order[]) => void>();
  private channel?: BroadcastChannel;

  constructor(private storage: Storage | undefined = globalThis.localStorage) {
    this.orders = this.load();
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(CHANNEL);
      this.channel.onmessage = () => this.reload();
    }
    globalThis.addEventListener?.('storage', (e: StorageEvent) => {
      if (e.key === KEY) this.reload();
    });
  }

  private load(): Order[] {
    const current = readJSON<Order[] | null>(KEY, null, this.storage);
    if (current) return current;
    // One-time migration from the v0.1 prototype.
    const migrated = migrateLegacyOrders(readJSON<unknown>(LEGACY_KEY, [], this.storage));
    if (migrated.length) writeJSON(KEY, migrated, this.storage);
    return migrated;
  }

  private reload() {
    this.orders = readJSON<Order[]>(KEY, [], this.storage);
    this.emit();
  }

  private commit(next: Order[]) {
    this.orders = next;
    writeJSON(KEY, next, this.storage);
    this.channel?.postMessage({ type: 'changed' });
    this.emit();
  }

  private emit() {
    for (const l of this.listeners) l(this.orders);
  }

  private patch(id: string, fn: (o: Order) => Order): Order {
    const found = this.get(id);
    if (!found) throw new Error(`Order ${id} not found`);
    const updated = fn(found);
    this.commit(this.orders.map((o) => (o.id === id ? updated : o)));
    return updated;
  }

  list() {
    return this.orders;
  }

  get(id: string) {
    return this.orders.find((o) => o.id === id);
  }

  create(order: Order) {
    this.commit([order, ...this.orders]);
    return order;
  }

  updateStatus(id: string, status: OrderStatus, by: 'staff' | 'system' = 'staff') {
    return this.patch(id, (o) => {
      if (!canTransition(o.status, status)) throw new Error(`Invalid transition ${o.status} → ${status}`);
      const at = new Date().toISOString();
      return { ...o, status, updatedAt: at, history: [...o.history, { status, at, by }] };
    });
  }

  updatePayment(id: string, status: PaymentStatus) {
    return this.patch(id, (o) => ({ ...o, payment: { ...o.payment, status }, updatedAt: new Date().toISOString() }));
  }

  subscribe(listener: (orders: Order[]) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const orderRepository: OrderRepository = new LocalOrderRepository();
