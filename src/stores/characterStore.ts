import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CharacterState {
  id: string | null; // null = belum memilih
  choose: (id: string) => void;
}

export const useCharacter = create<CharacterState>()(
  persist((set) => ({ id: null, choose: (id) => set({ id }) }), { name: 'hexa.character' }),
);
