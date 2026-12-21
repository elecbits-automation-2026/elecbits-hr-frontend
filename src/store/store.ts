import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { MyState, PersistedState } from '@typeDefs/store/store.type';
import { tokenStorage } from '@utils/tokenStorage';
import { createUserSlice } from './slices/user.slice';

/**
 * The app store. Only who is signed in is persisted, under the same localStorage
 * key as before (`elecbits-hr-session`). The access token is not in the store:
 * `sessionService` keeps it in its own key (see `utils/tokenStorage`).
 *
 * Versions 0 and 1 also saved `accessToken` here. Migrating moves it to the token
 * key once, so people stay signed in across this change. Anything unreadable
 * starts signed out.
 */
export const useMyStore = create<MyState>()(
  persist((...a) => ({ ...createUserSlice(...a) }), {
    name: 'elecbits-hr-session',
    version: 2,
    partialize: (s): PersistedState => ({ user: s.user }),
    migrate: (saved) => {
      const s = (saved ?? {}) as Partial<PersistedState> & { accessToken?: unknown };
      if (typeof s.accessToken === 'string' && !tokenStorage.get()) tokenStorage.set(s.accessToken);
      return { user: s.user ?? null } as MyState;
    },
  }),
);
