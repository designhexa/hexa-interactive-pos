import type { CartLine, Order, OrderStatus } from '@/domain/types';

/** v0.1 prototype stored orders under localStorage "orders" with this shape. */
interface LegacyOrder {
  id: number;
  cart: { id: number; name: string; unit?: number; price?: number; qty: number; options?: string; key?: number }[];
  total: number;
  pay: string;
  note: string;
  status: string;
  table: string;
}

const LEGACY_STATUS: Record<string, OrderStatus> = {
  Menunggu: 'pending',
  Diproses: 'preparing',
  'Siap disajikan': 'ready',
  Selesai: 'completed',
};

const LEGACY_EXPERIENCE: Record<string, string> = {
  'Caramel Macchiato Iced': 'iced-caramel-macchiato',
  'Iced Matcha Latte': 'iced-matcha-latte',
  'Iced Chocolate': 'iced-chocolate',
  'Butter Croissant': 'butter-croissant',
  'Iced Americano': 'iced-americano',
};

export function migrateLegacyOrders(raw: unknown): Order[] {
  if (!Array.isArray(raw)) return [];
  return (raw as LegacyOrder[]).filter((o) => o && Array.isArray(o.cart)).map((o) => {
    const at = new Date(typeof o.id === 'number' ? o.id : Date.now()).toISOString();
    const lines: CartLine[] = o.cart.map((c, i) => {
      const unit = c.unit ?? c.price ?? 0;
      return {
        lineId: `legacy-${o.id}-${i}`,
        productId: String(c.id),
        name: c.name,
        experienceId: LEGACY_EXPERIENCE[c.name] ?? 'iced-americano',
        basePrice: unit,
        selections: c.options
          ? [{ groupId: 'legacy', groupLabel: 'Opsi', optionId: 'legacy', optionLabel: c.options, priceDelta: 0 }]
          : [],
        unitPrice: unit,
        qty: c.qty,
      };
    });
    const status = LEGACY_STATUS[o.status] ?? 'pending';
    // Prototype prices had no tax; keep its total untouched.
    return {
      id: `legacy-${o.id}`,
      number: String(o.id).slice(-6),
      createdAt: at,
      updatedAt: at,
      channel: 'customer-qr',
      serviceMode: 'dine-in',
      table: { id: `table-${o.table}`, label: o.table, area: 'Indoor', seats: 4 },
      lines,
      note: o.note ?? '',
      pricing: { subtotal: o.total, discount: 0, serviceCharge: 0, tax: 0, total: o.total },
      payment: {
        method: o.pay?.startsWith('QRIS') ? 'qris-simulated' : 'pay-at-cashier',
        status: 'unpaid',
      },
      status,
      history: [{ status, at, by: 'system' }],
      legacy: true,
    } satisfies Order;
  });
}
