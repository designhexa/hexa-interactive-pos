import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { TableInfo, TableSession } from '@/domain/types';

const SESSION_TTL_MS = 6 * 60 * 60 * 1000; // a table visit rarely exceeds 6h

interface SessionState {
  session: TableSession | null;
  startDineIn: (table: TableInfo, source: TableSession['source']) => void;
  startTakeaway: () => void;
  end: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      session: null,
      startDineIn: (table, source) =>
        set({ session: { mode: 'dine-in', table, source, startedAt: new Date().toISOString() } }),
      startTakeaway: () =>
        set({ session: { mode: 'takeaway', source: 'takeaway', startedAt: new Date().toISOString() } }),
      end: () => set({ session: null }),
    }),
    {
      name: 'hexa.session',
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        const s = state?.session;
        if (s && Date.now() - new Date(s.startedAt).getTime() > SESSION_TTL_MS) state?.end();
      },
    },
  ),
);

export const sessionLabel = (s: TableSession | null) =>
  !s ? 'Belum pilih meja' : s.mode === 'takeaway' ? 'Takeaway' : `Meja ${s.table?.label} · Dine-in`;
