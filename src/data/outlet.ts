import type { OutletSettings } from '@/domain/types';

/** Sample outlet configuration. Phase 3 moves this to Outlet Settings (backend). */
export const OUTLET: OutletSettings = {
  name: 'Ruang Kopi & Pastry',
  shortName: 'Ruang Kopi',
  taxRate: 0.1,
  taxLabel: 'Pajak PB1 (10%)',
  serviceChargeRate: 0,
  currency: 'IDR',
};
