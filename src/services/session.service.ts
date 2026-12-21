import type { Session } from '@typeDefs/services/api/auth.api.service.type';
import { useMyStore } from '@store/store';
import { tokenStorage } from '@utils/tokenStorage';

/**
 * The one place that reads or writes the session. The access token lives in its
 * own localStorage key (`utils/tokenStorage`), the signed-in person in the store.
 * The axios instance and `authService` both go through here, so nothing else
 * touches the token or the store's user for auth.
 */
export const sessionService = {
  getAccessToken: (): string | null => {
    // Reading the store first runs its one-time migration of an old saved session.
    void useMyStore.getState();
    return tokenStorage.get();
  },
  getEmployeeId: (): string | null => useMyStore.getState().user?.employeeId ?? null,
  save: (session: Session): void => {
    tokenStorage.set(session.accessToken);
    useMyStore.getState().setUser(session.user);
  },
  clear: (): void => {
    tokenStorage.clear();
    useMyStore.getState().clearUser();
  },
};
