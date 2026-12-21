import { Route, Routes } from 'react-router-dom';

import { ROUTE_TITLES } from '@constants/Common/navigation/documentTitles.constants';
import {
  ADMIN_ROUTE,
  EMPLOYEE_PORTAL_ROUTE,
  SYSTEM_PORTAL_ROUTE,
} from '@constants/Common/navigation/routes.constants';
import NotFoundPage from '@pages/Common/Handlers/NotFound.page';
import PortalRedirect from '@providers/PortalRedirect.guard';
import { lazyRoute } from '@utils/lazyRoute';
import { ADMIN_ROUTES, AdminShell } from './admin.routes';
import { EMPLOYEE_ROUTES, EmployeeShell } from './employee.routes';
import { HR_ROUTES, HrShell } from './hr.routes';
import RouteScreen from './RouteScreen.route';

const AuthPage = lazyRoute(() => import('@pages/Common/Authentication/Auth.page'));

/*
 * The whole route tree. Each shell's pages live in its own file (employee / hr /
 * admin .routes.tsx, with the lazy pages in pages.lazy.ts); this file only puts
 * them together under each portal prefix.
 *
 * Unlike the XOR demo's three separate portals, the HRMS is ONE app: every
 * signed-in person gets the Employee shell, and the HR and Admin consoles are
 * extra shells unlocked by the permissions the person holds (design doc §1).
 * Auth is applied by shell: anything nested under one is guarded.
 */

const notFound = (
  <RouteScreen title={ROUTE_TITLES.notFound}>
    <NotFoundPage />
  </RouteScreen>
);
const AppRoutes = () => (
  <Routes>
    {/* ── Public: sign in / claim (outside every shell, reachable signed out) ── */}
    <Route
      path='/auth'
      element={
        <RouteScreen title={ROUTE_TITLES.auth}>
          <AuthPage />
        </RouteScreen>
      }
    />

    {/*
      Every signed-in URL starts with the person's portal (me.portalType):
      /employee, /system or /admin. The HR console sits under <portal>/hr.
      An unprefixed URL (old links, '/hr/...', '/my-leaves') is sent to the
      same page under the person's own portal by PortalRedirect below.
    */}
    <Route path={EMPLOYEE_PORTAL_ROUTE} element={<EmployeeShell />}>
      {EMPLOYEE_ROUTES}
      <Route path='*' element={notFound} />
    </Route>
    <Route path={`${EMPLOYEE_PORTAL_ROUTE}/hr`} element={<HrShell />}>
      {HR_ROUTES}
    </Route>
    <Route path={SYSTEM_PORTAL_ROUTE} element={<EmployeeShell />}>
      {EMPLOYEE_ROUTES}
      <Route path='*' element={notFound} />
    </Route>
    <Route path={`${SYSTEM_PORTAL_ROUTE}/hr`} element={<HrShell />}>
      {HR_ROUTES}
    </Route>
    <Route path={ADMIN_ROUTE} element={<AdminShell />}>
      {ADMIN_ROUTES}
      <Route path='*' element={notFound} />
    </Route>
    <Route path={`${ADMIN_ROUTE}/hr`} element={<HrShell />}>
      {HR_ROUTES}
    </Route>

    {/* Anything else: the same page under the person's own portal (or sign-in). */}
    <Route path='*' element={<PortalRedirect />} />
  </Routes>
);

export default AppRoutes;
