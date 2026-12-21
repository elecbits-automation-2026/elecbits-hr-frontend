import { useEffect, type ReactNode } from 'react';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import { queryClient } from '@providers/queryClient';
import * as meApi from '@services/api/me.api.service';
import { authService } from '@services/auth.service';

/**
 * Starts the session bootstrap once, at app start: if someone is signed in, GET /me
 * begins loading before the first guarded page mounts. `ProtectedRoute` reads the
 * same `queryKeys.me()` entry and waits on it, so there is still one request.
 * It never blocks rendering: the sign-in page paints straight away.
 */
const AuthSessionProvider = ({ children }: { children: ReactNode }) => {
  useEffect(() => {
    if (authService.isSignedIn()) {
      void queryClient.prefetchQuery({
        queryKey: queryKeys.me(),
        queryFn: meApi.get,
        staleTime: 60_000,
      });
    }
  }, []);
  return <>{children}</>;
};

export default AuthSessionProvider;
