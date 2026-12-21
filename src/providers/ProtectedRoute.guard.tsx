import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';

import { AUTH_ROUTE, HR_ROUTE } from '@constants/Common/navigation/routes.constants';
import { APP_SECTION, type AppSection } from '@constants/Common/auth/portal.constants';
import PrivacyGate from '@components/Common/Privacy/PrivacyGate.component';
import * as meApi from '@services/api/me.api.service';
import { authService } from '@services/auth.service';
import {
  canEnterSection,
  hrHomeFor,
  inPortal,
  landingFor,
  portalPrefix,
  prefixOf,
  sectionDeniedReason,
} from '@utils/sections';
import { DeniedRedirect } from './PageGate.guard';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * Route guard. Signed out -> the login screen.
 *
 * `section` names the console this subtree belongs to. Whether the caller may
 * see it comes from GET /me (permissions + owner/superadmin flags), the guard is
 * a convenience only; the backend enforces access on every request, so hiding
 * a screen is UX, not security (design doc §10).
 */
const ProtectedRoute = ({ children, section }: { children: ReactNode; section: AppSection }) => {
  const signedIn = authService.isSignedIn();
  const { pathname, search, hash } = useLocation();
  const {
    data: me,
    isLoading,
    error,
  } = useQuery({
    queryKey: queryKeys.me(),
    queryFn: meApi.get,
    staleTime: 60_000,
    enabled: signedIn,
  });

  if (!signedIn) return <Navigate to={AUTH_ROUTE} replace />;
  if (isLoading) return null;
  // The axios interceptor clears the session on 401; anything else that
  // breaks /me also leaves us unable to decide, back to sign-in.
  if (error || !me) return <Navigate to={AUTH_ROUTE} replace />;

  // Every URL sits under the person's own portal (/employee, /system, /admin). A URL
  // under another portal's prefix moves to the same page under their own; the Admin
  // console itself is refused below instead (canEnterSection).
  const own = portalPrefix(me);
  const found = prefixOf(pathname);
  if (found && found !== own && section !== APP_SECTION.admin) {
    return <Navigate to={`${inPortal(me, pathname)}${search}${hash}`} replace />;
  }

  // Same list the sidebar draws from (`me.navigation`): visibility and access can never drift.
  if (!canEnterSection(me, section)) {
    return (
      <DeniedRedirect
        to={landingFor(me)}
        message={`${sectionDeniedReason(section)} You don't have access to it, so you're on your own page instead.`}
      />
    );
  }
  // Bare /hr lands on this person's own HR main page (Payroll for PR, Assets for OPS, ...).
  // Each page below checks its own entry in `me.navigation` (PageGate in RouteScreen).
  if (section === APP_SECTION.hr && pathname.replace(/\/+$/, '') === `${own}${HR_ROUTE}`) {
    return <Navigate to={hrHomeFor(me)} replace />;
  }
  // The privacy notice must be accepted (per version) before anything else.
  return <PrivacyGate>{children}</PrivacyGate>;
};

export default ProtectedRoute;
