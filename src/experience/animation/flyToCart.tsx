import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { create } from 'zustand';
import type { ReactNode } from 'react';

/**
 * Add-to-cart choreography: a copy of the product art arcs from the button
 * to whichever element is registered as the cart target, then the target
 * "gulps" (see useCartPulse). Purely presentational — the cart store has
 * already been updated before the flight starts.
 */
interface Flight {
  id: number;
  from: DOMRect;
  art: ReactNode;
}

interface FlyState {
  flights: Flight[];
  pulse: number;
  target: HTMLElement | null;
  launch: (from: DOMRect, art: ReactNode) => void;
  land: (id: number) => void;
  setTarget: (el: HTMLElement | null) => void;
}

let seq = 0;
export const useFlyStore = create<FlyState>((set, get) => ({
  flights: [],
  pulse: 0,
  target: null,
  launch: (from, art) => {
    if (!get().target) {
      set({ pulse: get().pulse + 1 });
      return;
    }
    set({ flights: [...get().flights, { id: ++seq, from, art }] });
    navigator.vibrate?.(8);
  },
  land: (id) => set({ flights: get().flights.filter((f) => f.id !== id), pulse: get().pulse + 1 }),
  setTarget: (target) => set({ target }),
}));

export const useCartPulse = () => useFlyStore((s) => s.pulse);
export const cartTargetRef = (el: HTMLElement | null) => {
  if (useFlyStore.getState().target !== el) useFlyStore.getState().setTarget(el);
};

export function FlyToCartLayer() {
  const flights = useFlyStore((s) => s.flights);
  const land = useFlyStore((s) => s.land);
  const target = useFlyStore((s) => s.target);
  const reduce = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 z-[60]" aria-hidden>
      <AnimatePresence>
        {flights.map((f) => {
          const to = target?.getBoundingClientRect();
          const size = 64;
          const x0 = f.from.left + f.from.width / 2 - size / 2;
          const y0 = f.from.top + f.from.height / 2 - size / 2;
          const x1 = to ? to.left + to.width / 2 - size / 2 : x0;
          const y1 = to ? to.top + to.height / 2 - size / 2 : y0;
          const peak = Math.min(y0, y1) - 120;
          return (
            <motion.div
              key={f.id}
              className="absolute size-16 rounded-2xl bg-cream/90 p-1 shadow-[var(--shadow-lift)]"
              initial={{ x: x0, y: y0, scale: 0.6, opacity: 0 }}
              animate={
                reduce
                  ? { x: x1, y: y1, opacity: [1, 0], scale: 0.4 }
                  : { x: [x0, (x0 + x1) / 2, x1], y: [y0, peak, y1], scale: [0.6, 1.15, 0.35], opacity: [0, 1, 1, 0.9], rotate: [0, -12, 8] }
              }
              transition={{ duration: reduce ? 0.2 : 0.75, ease: [0.45, 0, 0.2, 1], times: reduce ? undefined : [0, 0.45, 1] }}
              onAnimationComplete={() => land(f.id)}
            >
              {f.art}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
