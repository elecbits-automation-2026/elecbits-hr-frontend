import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense, type ReactNode } from 'react';

import Toaster from '@components/Common/Utilities/Toaster.component';
import AuthSessionProvider from '@providers/AuthSession.provider';
import { queryClient } from '@providers/queryClient';

/**
 * The React Query devtools load only in development and only when
 * VITE_ENABLE_REACT_QUERY_DEVTOOLS=true, so the chunk is never in a production build.
 */
const Devtools =
  import.meta.env.DEV && import.meta.env.VITE_ENABLE_REACT_QUERY_DEVTOOLS === 'true'
    ? lazy(() =>
        import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
      )
    : null;

/**
 * Global providers, composed in one place. React Query owns all server state
 * (there is no duplicate cache in zustand: the store holds only the
 * session). The client lives at module level (`queryClient.ts`) so sign-in
 * and sign-out can clear it.
 */
const AppProviders = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <AuthSessionProvider>{children}</AuthSessionProvider>
    <Toaster />
    {Devtools && (
      <Suspense fallback={null}>
        <Devtools initialIsOpen={false} />
      </Suspense>
    )}
  </QueryClientProvider>
);

export default AppProviders;
