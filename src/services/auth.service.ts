import type { Session } from '@typeDefs/services/api/auth.api.service.type';
import { AUTH_ENDPOINTS } from '@constants/Common/api/auth.api.constants';
import { queryClient } from '@providers/queryClient';
import { sessionService } from '@services/session.service';
import { api } from '@utils/axiosInstance';

/**
 * Auth flows (design doc §5): sign in, claim the record HRBP created, and the
 * one-time org claim. Each stores the returned session so the interceptor can
 * attach the token; the server also sets the httpOnly refresh cookie the
 * interceptor renews it with. Every session change clears the query cache,
 * cached "my" data must never carry over to the next person.
 */
export const authService = {
  login: async (email: string, password: string): Promise<Session> => {
    const { data } = await api.post<Session>(AUTH_ENDPOINTS.login, { email, password });
    queryClient.clear();
    sessionService.save(data);
    return data;
  },

  claimRecord: async (email: string, password: string, token: string): Promise<Session> => {
    // `token` is the single-use invite token from the claim link HR shared.
    const { data } = await api.post<Session>(AUTH_ENDPOINTS.claim, { email, password, token });
    queryClient.clear();
    sessionService.save(data);
    return data;
  },

  /**
   * Sign out here AND on the server: the refresh cookie's sign-in is revoked,
   * so the session can't be renewed from this browser. Local state clears
   * immediately; a network failure still leaves the user signed out here.
   */
  logout: (): void => {
    sessionService.clear();
    queryClient.clear();
    void api.post(AUTH_ENDPOINTS.logout).catch(() => undefined);
  },

  isSignedIn: (): boolean => sessionService.getAccessToken() !== null,
};
