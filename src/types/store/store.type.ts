import type { UserSlice } from '@typeDefs/store/slices/user.slice.type';

/** The whole app store: one slice per concern, composed in `store/store.ts`. */
export type MyState = UserSlice;

/** What is written to localStorage. Bump the version in `store.ts` when this changes. */
export type PersistedState = Pick<UserSlice, 'user'>;
