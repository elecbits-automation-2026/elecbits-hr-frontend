import { Navigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { ROUTE_TITLES } from '@constants/Common/navigation/documentTitles.constants';
import { AUTH_ROUTE } from '@constants/Common/navigation/routes.constants';
import NotFoundPage from '@pages/Common/Handlers/NotFound.page';
import RouteScreen from '@routes/RouteScreen.route';
import * as meApi from '@services/api/me.api.service';
import { authService } from '@services/auth.service';
import { inPortal, portalPrefix, prefixOf } from '@utils/sections';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * A URL outside every portal ('/', '/hr/people', '/my-leaves?tab=x'): the same page
 * under the signed-in person's own portal prefix (/employee, /system or /admin), so
 * every in-app link keeps working. Signed out -> sign-in; a URL already under the
 * person's portal that matched nothing -> not found.
 */
const PortalRedirect = () => {
  const signedIn = authService.isSignedIn();
  const { pathname, search, hash } = useLocation();
  const { data: me, isLoading } = useQuery({
    queryKey: queryKeys.me(),
    queryFn: meApi.get,
    staleTime: 60_000,
    enabled: signedIn,
  });

  if (!signedIn) return <Navigate to={AUTH_ROUTE} replace />;
  if (isLoading) return null;
  if (!me) return <Navigate to={AUTH_ROUTE} replace />;
  if (prefixOf(pathname) === portalPrefix(me)) {
    return (
      <RouteScreen title={ROUTE_TITLES.notFound}>
        <NotFoundPage />
      </RouteScreen>
    );
  }
  return <Navigate to={`${inPortal(me, pathname)}${search}${hash}`} replace />;
};

export default PortalRedirect;
