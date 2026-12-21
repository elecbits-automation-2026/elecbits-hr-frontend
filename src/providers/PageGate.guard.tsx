import { useEffect, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { canOpenPage, landingFor } from '@utils/sections';
import { toast } from '@utils/toast';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * A redirect that says why: a shared link to a page this person can't open
 * shouldn't just silently land them somewhere else (one toast per refusal).
 */
export const DeniedRedirect = ({ to, message }: { to: string; message: string | null }) => {
  useEffect(() => {
    if (message) toast.info(message);
  }, [message]);
  return <Navigate to={to} replace />;
};

/**
 * One page's gate: it opens only when `me.navigation` lists `page` (the server's answer to
 * "which pages do this person's permissions open"). Otherwise the person lands on their own
 * start page with a short note. Runs inside the section guard, so `/me` is already cached.
 * The backend still checks every request; this is visibility only.
 */
const PageGate = ({ page, children }: { page: string; children: ReactNode }) => {
  const { pathname } = useLocation();
  const { data: me } = useQuery({
    queryKey: queryKeys.me(),
    queryFn: meApi.get,
    staleTime: 60_000,
  });

  if (!me) return null;
  if (canOpenPage(me, page)) return <>{children}</>;
  const to = landingFor(me);
  // Nothing to fall back to (an account with no pages at all): say so instead of looping.
  if (to === pathname) {
    return (
      <p className='p-6 text-sm text-slate-500'>
        There is nothing here for your account yet. Ask Admin if you need access.
      </p>
    );
  }
  return (
    <DeniedRedirect
      to={to}
      message="That page isn't part of your access, so you're on your own page instead."
    />
  );
};

export default PageGate;
