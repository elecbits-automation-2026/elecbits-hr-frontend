import { Navigate, Outlet, Route } from 'react-router-dom';

import { APP_SECTION } from '@constants/Common/auth/portal.constants';
import { ROUTE_TITLES } from '@constants/Common/navigation/documentTitles.constants';
import AdminLayout from '@layouts/Admin/admin.layout';
import ProtectedRoute from '@providers/ProtectedRoute.guard';
import {
  InviteEmployeePage,
  AdminHomePage,
  RolesAccessPage,
  AuditLogPage,
  AdminReimbursementsPage,
  OrgSettingsPage,
} from './pages.lazy';
import RouteScreen from './RouteScreen.route';

export const AdminShell = () => (
  <ProtectedRoute section={APP_SECTION.admin}>
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  </ProtectedRoute>
);

/** The Admin console's pages, at the root of /admin. */
export const ADMIN_ROUTES = (
  <>
    <Route
      index
      element={
        <RouteScreen title={ROUTE_TITLES.adminHome} page='admin-home'>
          <AdminHomePage />
        </RouteScreen>
      }
    />
    <Route
      path='invite'
      element={
        <RouteScreen title={ROUTE_TITLES.adminInvite} page='admin-invite'>
          <InviteEmployeePage />
        </RouteScreen>
      }
    />
    <Route
      path='access'
      element={
        <RouteScreen title={ROUTE_TITLES.adminAccess} page='admin-access'>
          <RolesAccessPage />
        </RouteScreen>
      }
    />
    {/* Punch zones became HR-managed locations (address + punch zone). */}
    <Route path='punch-zones' element={<Navigate to='/hr/locations' replace />} />
    <Route
      path='settings'
      element={
        <RouteScreen title={ROUTE_TITLES.adminSettings} page='admin-settings'>
          <OrgSettingsPage />
        </RouteScreen>
      }
    />
    <Route
      path='reimbursements'
      element={
        <RouteScreen title={ROUTE_TITLES.adminReimbursements} page='admin-reimbursements'>
          <AdminReimbursementsPage />
        </RouteScreen>
      }
    />
    <Route
      path='audit-log'
      element={
        <RouteScreen title={ROUTE_TITLES.adminAudit} page='admin-audit-log'>
          <AuditLogPage />
        </RouteScreen>
      }
    />
  </>
);
