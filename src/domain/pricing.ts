import type { CartLine, ModifierGroup, OutletSettings, PricingBreakdown, Product, Selection } from './types';

/** Resolve a {groupId: optionId} map into explicit selections, filling defaults. */
export function resolveSelections(
  product: Product,
  groups: Record<string, ModifierGroup>,
  chosen: Record<string, string>,
): Selection[] {
  return product.modifierGroupIds.map((gid) => {
    const group = groups[gid];
    if (!group) throw new Error(`Unknown modifier group "${gid}" on ${product.id}`);
    const option =
      group.options.find((o) => o.id === chosen[gid]) ??
      group.options.find((o) => o.id === group.defaultOptionId) ??
      group.options[0];
    return {
      groupId: group.id,
      groupLabel: group.label,
      optionId: option.id,
      optionLabel: option.label,
      priceDelta: option.priceDelta,
    };
  });
}

export const unitPrice = (basePrice: number, selections: Selection[]) =>
  basePrice + selections.reduce((sum, s) => sum + s.priceDelta, 0);

export const lineTotal = (line: Pick<CartLine, 'unitPrice' | 'qty'>) => line.unitPrice * line.qty;

/** Stable signature so identical configurations merge into one cart line. */
export const configurationKey = (productId: string, selections: Selection[], note = '') =>
  [productId, ...selections.map((s) => `${s.groupId}:${s.optionId}`), note.trim()].join('|');

export const selectionSummary = (selections: Selection[]) =>
  selections.map((s) => s.optionLabel).join(' · ');

/**
 * Order pricing. Rounding happens per component to whole rupiah, matching
 * how receipts are printed in Indonesia (PB1 is applied after discounts and
 * service charge).
 */
export function priceOrder(
  lines: Pick<CartLine, 'unitPrice' | 'qty'>[],
  outlet: Pick<OutletSettings, 'taxRate' | 'serviceChargeRate'>,
  discount = 0,
): PricingBreakdown {
  const subtotal = lines.reduce((sum, l) => sum + lineTotal(l), 0);
  const safeDiscount = Math.min(Math.max(0, Math.round(discount)), subtotal);
  const afterDiscount = subtotal - safeDiscount;
  const serviceCharge = Math.round(afterDiscount * outlet.serviceChargeRate);
  const tax = Math.round((afterDiscount + serviceCharge) * outlet.taxRate);
  return { subtotal, discount: safeDiscount, serviceCharge, tax, total: afterDiscount + serviceCharge + tax };
}
