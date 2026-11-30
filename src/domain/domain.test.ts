import { describe, expect, it } from 'vitest';
import { MODIFIER_GROUPS, PRODUCTS } from '@/data/catalog';
import { canTransition, nextStatus, progressOf } from './orderStatus';
import { configurationKey, priceOrder, resolveSelections, unitPrice } from './pricing';

const macchiato = PRODUCTS.find((p) => p.id === 'caramel-macchiato-iced')!;
const croissant = PRODUCTS.find((p) => p.id === 'butter-croissant')!;

describe('pricing', () => {
  it('keeps v0.1 behaviour: oat milk adds Rp 5.000', () => {
    const sel = resolveSelections(macchiato, MODIFIER_GROUPS, { milk: 'oat' });
    expect(unitPrice(macchiato.basePrice, sel)).toBe(37000);
  });

  it('fills defaults for missing or unknown choices', () => {
    const sel = resolveSelections(macchiato, MODIFIER_GROUPS, { ice: 'bogus' });
    expect(sel.find((s) => s.groupId === 'ice')?.optionId).toBe('normal');
    expect(unitPrice(macchiato.basePrice, sel)).toBe(32000);
  });

  it('stacks deltas (large + oat + double)', () => {
    const sel = resolveSelections(macchiato, MODIFIER_GROUPS, { size: 'large', milk: 'oat', shot: 'double' });
    expect(unitPrice(macchiato.basePrice, sel)).toBe(32000 + 6000 + 5000 + 6000);
  });

  it('pastry has no drink modifiers', () => {
    const sel = resolveSelections(croissant, MODIFIER_GROUPS, {});
    expect(sel.map((s) => s.groupId)).toEqual(['warm']);
  });

  it('applies PB1 after discount & service, rounded to rupiah', () => {
    const p = priceOrder([{ unitPrice: 32000, qty: 2 }, { unitPrice: 24000, qty: 1 }], { taxRate: 0.1, serviceChargeRate: 0.05 }, 8000);
    expect(p).toEqual({ subtotal: 88000, discount: 8000, serviceCharge: 4000, tax: 8400, total: 92400 });
  });

  it('caps discount at subtotal', () => {
    expect(priceOrder([{ unitPrice: 10000, qty: 1 }], { taxRate: 0.1, serviceChargeRate: 0 }, 50000).total).toBe(0);
  });

  it('configuration key distinguishes options and notes', () => {
    const a = resolveSelections(macchiato, MODIFIER_GROUPS, {});
    const b = resolveSelections(macchiato, MODIFIER_GROUPS, { ice: 'less' });
    expect(configurationKey('x', a)).not.toBe(configurationKey('x', b));
    expect(configurationKey('x', a, 'es dipisah')).not.toBe(configurationKey('x', a));
  });
});

describe('order status machine', () => {
  it('follows Menunggu → Diproses → Siap → Selesai', () => {
    expect(nextStatus('pending')).toBe('preparing');
    expect(nextStatus('preparing')).toBe('ready');
    expect(nextStatus('ready')).toBe('completed');
    expect(nextStatus('completed')).toBeNull();
  });
  it('forbids skipping and late cancellation', () => {
    expect(canTransition('pending', 'ready')).toBe(false);
    expect(canTransition('pending', 'cancelled')).toBe(true);
    expect(canTransition('ready', 'cancelled')).toBe(false);
  });
  it('reports progress', () => {
    expect(progressOf('pending')).toBe(0.25);
    expect(progressOf('completed')).toBe(1);
  });
});
