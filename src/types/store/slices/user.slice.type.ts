import type { Session } from '@typeDefs/services/api/auth.api.service.type';

/**
 * The signed-in person: identity only. What they may do comes from GET /me on
 * every load, never from anything cached here, so a revoked grant takes effect
 * on the next request (design doc §10). The access token is kept outside the
 * store by `sessionService`.
 */
export interface UserSlice {
  user: Session['user'] | null;
  setUser: (user: Session['user']) => void;
  clearUser: () => void;
}
