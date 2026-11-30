import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Orders placed from this device, so the customer can find their tracker again. */
interface MyOrdersState {
  ids: string[];
  remember: (id: string) => void;
}

export const useMyOrders = create<MyOrdersState>()(
  persist((set, get) => ({ ids: [], remember: (id) => set({ ids: [id, ...get().ids.filter((x) => x !== id)].slice(0, 20) }) }), {
    name: 'hexa.my-orders',
  }),
);
