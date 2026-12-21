import type { StateCreator } from 'zustand';

import type { MyState } from '@typeDefs/store/store.type';
import type { UserSlice } from '@typeDefs/store/slices/user.slice.type';

export const createUserSlice: StateCreator<MyState, [], [], UserSlice> = (set) => ({
  user: null,
  setUser: (user) => set({ user }),
  clearUser: () => set({ user: null }),
});
