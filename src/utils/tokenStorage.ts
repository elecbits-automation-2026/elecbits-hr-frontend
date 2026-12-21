/**
 * Where the access token lives: its own localStorage key, outside the Zustand
 * store, so the store only holds who is signed in. Only `sessionService` (and
 * the store's one-time migration of the old saved session) should call this.
 * The refresh token is never here: it is an httpOnly cookie scripts can't read.
 */
const KEY = 'elecbits-hr-token';

export const tokenStorage = {
  get: (): string | null => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set: (token: string): void => {
    try {
      localStorage.setItem(KEY, token);
    } catch {
      // Storage full or blocked: the session lasts until the tab closes.
    }
  },
  clear: (): void => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Nothing to clear.
    }
  },
};
