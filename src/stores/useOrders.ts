import { useCallback, useSyncExternalStore } from 'react';
import { orderRepository } from '@/services/orderRepository';

const subscribe = (cb: () => void) => {
  const off = orderRepository.subscribe(cb);
  return () => void off();
};

/** Live list of orders; re-renders on local and cross-tab changes. */
export function useOrders() {
  return useSyncExternalStore(subscribe, () => orderRepository.list());
}

export function useOrder(id: string | undefined) {
  const get = useCallback(() => (id ? orderRepository.get(id) : undefined), [id]);
  return useSyncExternalStore(subscribe, get);
}
