import { describe, expect, it } from 'vitest';
import { resolveTableToken, TABLES } from '@/data/tables';
import { migrateLegacyOrders } from './legacyMigration';
import { LocalOrderRepository } from './orderRepository';
import type { Order } from '@/domain/types';

class MemoryStorage implements Storage {
  private m = new Map<string, string>();
  get length() {
    return this.m.size;
  }
  clear() {
    this.m.clear();
  }
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  key(i: number) {
    return [...this.m.keys()][i] ?? null;
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
}

const legacy = [
  {
    id: 1732950000000,
    cart: [{ id: 1, name: 'Caramel Macchiato Iced', price: 32000, unit: 37000, qty: 2, options: 'Normal Ice · Normal Sugar · Oat Milk', key: 1 }],
    total: 74000,
    pay: 'QRIS (simulasi)',
    note: 'tanpa sedotan',
    status: 'Diproses',
    table: '04',
  },
];

describe('legacy migration (v0.1 → v2)', () => {
  it('maps status, payment, table and keeps the original total', () => {
    const [o] = migrateLegacyOrders(legacy);
    expect(o.status).toBe('preparing');
    expect(o.payment.method).toBe('qris-simulated');
    expect(o.table?.label).toBe('04');
    expect(o.pricing.total).toBe(74000);
    expect(o.lines[0].unitPrice).toBe(37000);
    expect(o.lines[0].selections[0].optionLabel).toContain('Oat Milk');
    expect(o.legacy).toBe(true);
  });
  it('ignores garbage', () => {
    expect(migrateLegacyOrders(null)).toEqual([]);
    expect(migrateLegacyOrders([{ nope: 1 }])).toEqual([]);
  });
});

describe('LocalOrderRepository', () => {
  it('migrates legacy storage once and persists updates', () => {
    const storage = new MemoryStorage();
    storage.setItem('orders', JSON.stringify(legacy));
    const repo = new LocalOrderRepository(storage);
    expect(repo.list()).toHaveLength(1);
    const id = repo.list()[0].id;
    repo.updateStatus(id, 'ready');
    expect(new LocalOrderRepository(storage).get(id)?.status).toBe('ready');
  });

  it('rejects invalid transitions and notifies subscribers', () => {
    const repo = new LocalOrderRepository(new MemoryStorage());
    const now = new Date().toISOString();
    const order = {
      id: 'o1',
      number: 'O1',
      createdAt: now,
      updatedAt: now,
      channel: 'customer-qr',
      serviceMode: 'takeaway',
      customerName: 'Ayu',
      lines: [],
      note: '',
      pricing: { subtotal: 0, discount: 0, serviceCharge: 0, tax: 0, total: 0 },
      payment: { method: 'pay-at-cashier', status: 'unpaid' },
      status: 'pending',
      history: [{ status: 'pending', at: now, by: 'customer' }],
    } satisfies Order;
    let calls = 0;
    repo.subscribe(() => calls++);
    repo.create(order);
    expect(() => repo.updateStatus('o1', 'completed')).toThrow();
    repo.updateStatus('o1', 'preparing');
    expect(repo.get('o1')?.history.map((h) => h.status)).toEqual(['pending', 'preparing']);
    expect(calls).toBe(2);
  });
});

describe('table QR tokens', () => {
  it('resolves token, scanned URL and plain number', () => {
    const t4 = TABLES[3];
    expect(resolveTableToken(t4.token)?.label).toBe('04');
    expect(resolveTableToken(`https://ruangkopi.example/t/${t4.token.toLowerCase()}`)?.label).toBe('04');
    expect(resolveTableToken('4')?.label).toBe('04');
    expect(resolveTableToken('RK99-0000')).toBeUndefined();
  });
});
