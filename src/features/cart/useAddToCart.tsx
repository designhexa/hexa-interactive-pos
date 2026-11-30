import { useCallback } from 'react';
import { MODIFIER_GROUPS } from '@/data/catalog';
import { resolveSelections } from '@/domain/pricing';
import type { Product } from '@/domain/types';
import { getExperience, ProductArt, resolveVisualState, useFlyStore } from '@/experience';
import { useCartStore } from '@/stores/cartStore';

/**
 * Glue between business logic (cart store, pricing) and the Experience
 * Engine (fly-to-cart). Keeps both sides ignorant of each other.
 */
export function useAddToCart() {
  const add = useCartStore((s) => s.add);
  const launch = useFlyStore((s) => s.launch);

  return useCallback(
    (product: Product, opts: { chosen?: Record<string, string>; qty?: number; note?: string; origin?: HTMLElement | null } = {}) => {
      const selections = resolveSelections(product, MODIFIER_GROUPS, opts.chosen ?? {});
      const line = add(product, selections, opts.qty ?? 1, opts.note);
      const descriptor = getExperience(product.experienceId);
      const state = resolveVisualState(descriptor, selections);
      if (opts.origin) launch(opts.origin.getBoundingClientRect(), <ProductArt descriptor={descriptor} state={state} className="size-full" />);
      return line;
    },
    [add, launch],
  );
}
