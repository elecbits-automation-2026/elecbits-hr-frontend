import { Navigate, Outlet, Route } from 'react-router-dom';

import { APP_SECTION } from '@constants/Common/auth/portal.constants';
import { ROUTE_TITLES } from '@constants/Common/navigation/documentTitles.constants';
import { GRIEVANCES_ROUTE } from '@constants/Common/navigation/routes.constants';
import EmployeeLayout from '@layouts/Employee/employee.layout';
import ProtectedRoute from '@providers/ProtectedRoute.guard';
import {
  HomePage,
  ProfilePage,
  TeamHubPage,
  MyAssetsPage,
  MyLeavesPage,
  MyAttendancePage,
  MyPayslipsPage,
  ReimbursementsPage,
  OrgPage,
  OrgEmployeePage,
  MyPoliciesPage,
  RecognitionPage,
  MyGrowthPage,
  MyPerformancePage,
  DailyKpiPage,
  ResignationPage,
  GrievancesPage,
} from './pages.lazy';
import RouteScreen from './RouteScreen.route';
import { useRouteParam } from '@hooks/Common/useRouteParam.hook';
import NotFoundPage from '@pages/Common/Handlers/NotFound.page';

/** Param bridge: reads `:employeeId` and hands it to the page as a prop. */
const OrgEmployeeRoute = () => {
  const employeeId = useRouteParam('employeeId');
  return employeeId ? <OrgEmployeePage employeeId={employeeId} /> : <NotFoundPage />;
};

export const EmployeeShell = () => (
  <ProtectedRoute section={APP_SECTION.employee}>
    <EmployeeLayout>
      <Outlet />
    </EmployeeLayout>
  </ProtectedRoute>
);

/** Everyone's own pages (home, profile, leave ...), under /employee or /system. */
export const EMPLOYEE_ROUTES = (
  <>
    <Route
      index
      element={
        <RouteScreen title={ROUTE_TITLES.home} page='home'>
          <HomePage />
        </RouteScreen>
      }
    />
    <Route
      path='profile'
      element={
        <RouteScreen title={ROUTE_TITLES.profile} page='profile'>
          <ProfilePage />
        </RouteScreen>
      }
    />
    <Route
      path='my-team'
      element={
        <RouteScreen title={ROUTE_TITLES.myTeam} page='my-team'>
          <TeamHubPage />
        </RouteScreen>
      }
    />
    <Route
      path='my-assets'
      element={
        <RouteScreen title={ROUTE_TITLES.myAssets} page='my-assets'>
          <MyAssetsPage />
        </RouteScreen>
      }
    />
    <Route
      path='my-leaves'
      element={
        <RouteScreen title={ROUTE_TITLES.myLeaves} page='my-leaves'>
          <MyLeavesPage />
        </RouteScreen>
      }
    />
    {/* Old team pages live inside My team now, bells and bookmarks still land. */}
    <Route path='team-leaves' element={<Navigate to='/my-team?tab=leave' replace />} />
    <Route
      path='my-attendance'
      element={
        <RouteScreen title={ROUTE_TITLES.myAttendance} page='my-attendance'>
          <MyAttendancePage />
        </RouteScreen>
      }
    />
    <Route path='team-attendance' element={<Navigate to='/my-team?tab=attendance' replace />} />
    <Route
      path='my-payslips'
      element={
        <RouteScreen title={ROUTE_TITLES.myPayslips} page='my-payslips'>
          <MyPayslipsPage />
        </RouteScreen>
      }
    />
    <Route
      path='reimbursements'
      element={
        <RouteScreen title={ROUTE_TITLES.reimbursements} page='reimbursements'>
          <ReimbursementsPage />
        </RouteScreen>
      }
    />
    <Route
      path='grievances'
      element={
        <RouteScreen title={ROUTE_TITLES.grievances} page='grievances'>
          <GrievancesPage />
        </RouteScreen>
      }
    />
    {/* Open door lives on Grievances; old links still work. */}
    <Route
      path='open-door'
      element={<Navigate to={`${GRIEVANCES_ROUTE}?tab=open-door`} replace />}
    />
    <Route
      path='org'
      element={
        <RouteScreen title={ROUTE_TITLES.org} page='org'>
          <OrgPage />
        </RouteScreen>
      }
    />
    <Route
      path='org/employees/:employeeId'
      element={
        <RouteScreen title={ROUTE_TITLES.orgEmployee} page='org'>
          <OrgEmployeeRoute />
        </RouteScreen>
      }
    />
    <Route
      path='policies'
      element={
        <RouteScreen title={ROUTE_TITLES.policies} page='policies'>
          <MyPoliciesPage />
        </RouteScreen>
      }
    />
    <Route
      path='recognition'
      element={
        <RouteScreen title={ROUTE_TITLES.recognition} page='recognition'>
          <RecognitionPage />
        </RouteScreen>
      }
    />
    <Route
      path='growth'
      element={
        <RouteScreen title={ROUTE_TITLES.growth} page='growth'>
          <MyGrowthPage />
        </RouteScreen>
      }
    />
    <Route
      path='daily-kpi'
      element={
        <RouteScreen title={ROUTE_TITLES.dailyKpi} page='daily-kpi'>
          <DailyKpiPage />
        </RouteScreen>
      }
    />
    <Route
      path='performance'
      element={
        <RouteScreen title={ROUTE_TITLES.performance} page='performance'>
          <MyPerformancePage />
        </RouteScreen>
      }
    />
    <Route
      path='resignation'
      element={
        <RouteScreen title={ROUTE_TITLES.resignation}>
          <ResignationPage />
        </RouteScreen>
      }
    />
  </>
);
