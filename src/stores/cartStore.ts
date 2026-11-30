import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { configurationKey, lineTotal, unitPrice } from '@/domain/pricing';
import type { CartLine, Product, Selection } from '@/domain/types';
import { uid } from '@/lib/id';

interface CartState {
  lines: CartLine[];
  add: (product: Product, selections: Selection[], qty: number, note?: string) => CartLine;
  setQty: (lineId: string, qty: number) => void;
  remove: (lineId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (product, selections, qty, note = '') => {
        const key = configurationKey(product.id, selections, note);
        const existing = get().lines.find(
          (l) => configurationKey(l.productId, l.selections, l.note) === key,
        );
        if (existing) {
          const merged = { ...existing, qty: existing.qty + qty };
          set({ lines: get().lines.map((l) => (l.lineId === existing.lineId ? merged : l)) });
          return merged;
        }
        const line: CartLine = {
          lineId: uid('ln-'),
          productId: product.id,
          name: product.name,
          experienceId: product.experienceId,
          basePrice: product.basePrice,
          selections,
          unitPrice: unitPrice(product.basePrice, selections),
          qty,
          note: note || undefined,
        };
        set({ lines: [...get().lines, line] });
        return line;
      },
      setQty: (lineId, qty) =>
        set({
          lines:
            qty <= 0
              ? get().lines.filter((l) => l.lineId !== lineId)
              : get().lines.map((l) => (l.lineId === lineId ? { ...l, qty: Math.min(qty, 99) } : l)),
        }),
      remove: (lineId) => set({ lines: get().lines.filter((l) => l.lineId !== lineId) }),
      clear: () => set({ lines: [] }),
    }),
    // Per-tab: a cart belongs to one ordering session on one device.
    { name: 'hexa.cart', storage: createJSONStorage(() => sessionStorage) },
  ),
);

export const selectCount = (s: CartState) => s.lines.reduce((n, l) => n + l.qty, 0);
export const selectSubtotal = (s: CartState) => s.lines.reduce((n, l) => n + lineTotal(l), 0);
