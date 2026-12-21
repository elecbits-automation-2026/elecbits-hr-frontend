import { Outlet, Route } from 'react-router-dom';

import { APP_SECTION } from '@constants/Common/auth/portal.constants';
import { ROUTE_TITLES } from '@constants/Common/navigation/documentTitles.constants';
import HrLayout from '@layouts/Hr/hr.layout';
import ProtectedRoute from '@providers/ProtectedRoute.guard';
import {
  PeoplePage,
  OrgStructurePage,
  DepartmentsPage,
  DesignationsPage,
  LocationsPage,
  EmployeeDocumentsPage,
  ExitsPage,
  HrLeavesPage,
  HrAttendancePage,
  HrPoliciesPage,
  QuarterReportsPage,
  PayrollPage,
  AssetsPage,
  RequestQueuePage,
  GatePassesPage,
  StockPage,
  OpsSetupPage,
} from './pages.lazy';
import RouteScreen from './RouteScreen.route';

export const HrShell = () => (
  <ProtectedRoute section={APP_SECTION.hr}>
    <HrLayout>
      <Outlet />
    </HrLayout>
  </ProtectedRoute>
);

/** The HR console's pages, mounted at /hr and, for admin accounts, at /admin/hr. */
export const HR_ROUTES = (
  <>
    {/* Bare /hr: the guard sends each person to their own HR main page. */}
    <Route
      path='people'
      element={
        <RouteScreen title={ROUTE_TITLES.hrPeople} page='hr-people'>
          <PeoplePage />
        </RouteScreen>
      }
    />
    <Route
      path='org-structure'
      element={
        <RouteScreen title={ROUTE_TITLES.hrOrg} page='hr-org-structure'>
          <OrgStructurePage />
        </RouteScreen>
      }
    />
    <Route
      path='departments'
      element={
        <RouteScreen title={ROUTE_TITLES.hrDepartments} page='hr-departments'>
          <DepartmentsPage />
        </RouteScreen>
      }
    />
    <Route
      path='designations'
      element={
        <RouteScreen title={ROUTE_TITLES.hrDesignations} page='hr-designations'>
          <DesignationsPage />
        </RouteScreen>
      }
    />
    <Route
      path='locations'
      element={
        <RouteScreen title={ROUTE_TITLES.hrLocations} page='hr-locations'>
          <LocationsPage />
        </RouteScreen>
      }
    />
    <Route
      path='employee-documents'
      element={
        <RouteScreen title={ROUTE_TITLES.hrEmployeeDocuments} page='hr-employee-documents'>
          <EmployeeDocumentsPage />
        </RouteScreen>
      }
    />
    <Route
      path='exits'
      element={
        <RouteScreen title={ROUTE_TITLES.hrExits} page='hr-exits'>
          <ExitsPage />
        </RouteScreen>
      }
    />
    <Route
      path='leaves'
      element={
        <RouteScreen title={ROUTE_TITLES.hrLeaves} page='hr-leaves'>
          <HrLeavesPage />
        </RouteScreen>
      }
    />
    <Route
      path='attendance'
      element={
        <RouteScreen title={ROUTE_TITLES.hrAttendance} page='hr-attendance'>
          <HrAttendancePage />
        </RouteScreen>
      }
    />
    <Route
      path='quarter-reports'
      element={
        <RouteScreen title={ROUTE_TITLES.hrQuarterReports} page='hr-quarter-reports'>
          <QuarterReportsPage />
        </RouteScreen>
      }
    />
    <Route
      path='policies'
      element={
        <RouteScreen title={ROUTE_TITLES.hrPolicies} page='hr-policies'>
          <HrPoliciesPage />
        </RouteScreen>
      }
    />
    <Route
      path='payroll'
      element={
        <RouteScreen title={ROUTE_TITLES.hrPayroll} page='hr-payroll'>
          <PayrollPage />
        </RouteScreen>
      }
    />
    {/* OPS section (asset management) */}
    <Route
      path='assets'
      element={
        <RouteScreen title={ROUTE_TITLES.opsAssets} page='hr-assets'>
          <AssetsPage />
        </RouteScreen>
      }
    />
    <Route
      path='asset-requests'
      element={
        <RouteScreen title={ROUTE_TITLES.opsRequests} page='hr-asset-requests'>
          <RequestQueuePage />
        </RouteScreen>
      }
    />
    <Route
      path='gate-passes'
      element={
        <RouteScreen title={ROUTE_TITLES.opsGatePasses} page='hr-gate-passes'>
          <GatePassesPage />
        </RouteScreen>
      }
    />
    <Route
      path='stock'
      element={
        <RouteScreen title={ROUTE_TITLES.opsStock} page='hr-stock'>
          <StockPage />
        </RouteScreen>
      }
    />
    <Route
      path='ops-setup'
      element={
        <RouteScreen title={ROUTE_TITLES.opsSetup} page='hr-ops-setup'>
          <OpsSetupPage />
        </RouteScreen>
      }
    />
  </>
);
