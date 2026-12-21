import { lazyRoute } from '@utils/lazyRoute';

/*
 * One chunk per screen: every page loads through lazyRoute so the sign-in
 * screen never pays for the consoles. The wait is covered by the Suspense
 * inside RouteScreen. Shared here because a page can sit in more than one shell.
 */
export const HomePage = lazyRoute(() => import('@pages/Employee/Home/Home.page'));
export const ProfilePage = lazyRoute(() => import('@pages/Employee/Profile/Profile.page'));
// My team merges the former My team / Team attendance / Team leaves pages.
export const TeamHubPage = lazyRoute(() => import('@pages/Employee/MyTeam/TeamHub.page'));
export const MyAssetsPage = lazyRoute(() => import('@pages/Employee/Assets/MyAssets.page'));
export const MyLeavesPage = lazyRoute(() => import('@pages/Employee/Leaves/MyLeaves.page'));
export const MyAttendancePage = lazyRoute(
  () => import('@pages/Employee/Attendance/MyAttendance.page'),
);
export const MyPayslipsPage = lazyRoute(() => import('@pages/Employee/Payslips/MyPayslips.page'));
export const ReimbursementsPage = lazyRoute(
  () => import('@pages/Employee/Reimbursements/Reimbursements.page'),
);
export const OrgPage = lazyRoute(() => import('@pages/Employee/Org/Org.page'));
export const OrgEmployeePage = lazyRoute(() => import('@pages/Employee/Org/OrgEmployee.page'));
export const MyPoliciesPage = lazyRoute(() => import('@pages/Employee/Policies/MyPolicies.page'));
export const RecognitionPage = lazyRoute(
  () => import('@pages/Employee/Recognition/Recognition.page'),
);
export const MyGrowthPage = lazyRoute(() => import('@pages/Employee/Growth/MyGrowth.page'));
export const MyPerformancePage = lazyRoute(
  () => import('@pages/Employee/Performance/MyPerformance.page'),
);
export const DailyKpiPage = lazyRoute(() => import('@pages/Employee/DailyKpi/DailyKpi.page'));
export const ResignationPage = lazyRoute(() => import('@pages/Employee/Exit/Resignation.page'));
export const GrievancesPage = lazyRoute(() => import('@pages/Employee/Grievances/Grievances.page'));

export const PeoplePage = lazyRoute(() => import('@pages/Hrbp/People/People.page'));
export const OrgStructurePage = lazyRoute(
  () => import('@pages/Hrbp/OrgStructure/OrgStructure.page'),
);
export const DepartmentsPage = lazyRoute(() => import('@pages/Hrbp/Departments/Departments.page'));
export const DesignationsPage = lazyRoute(
  () => import('@pages/Hrbp/Designations/Designations.page'),
);
export const LocationsPage = lazyRoute(() => import('@pages/Hrbp/Locations/Locations.page'));
export const EmployeeDocumentsPage = lazyRoute(
  () => import('@pages/Hrbp/EmployeeDocuments/EmployeeDocuments.page'),
);
export const ExitsPage = lazyRoute(() => import('@pages/Hrbp/Exits/Exits.page'));
export const HrLeavesPage = lazyRoute(() => import('@pages/Hrbp/Leaves/Leaves.page'));
export const HrAttendancePage = lazyRoute(() => import('@pages/Hrbp/Attendance/Attendance.page'));
export const HrPoliciesPage = lazyRoute(() => import('@pages/Hrbp/Policies/Policies.page'));
export const QuarterReportsPage = lazyRoute(
  () => import('@pages/Hrbp/QuarterReports/QuarterReports.page'),
);
export const PayrollPage = lazyRoute(() => import('@pages/Pr/Payroll/Payroll.page'));

export const AssetsPage = lazyRoute(() => import('@pages/Ops/Assets/Assets.page'));
export const RequestQueuePage = lazyRoute(() => import('@pages/Ops/Requests/RequestQueue.page'));
export const GatePassesPage = lazyRoute(() => import('@pages/Ops/GatePasses/GatePasses.page'));
export const StockPage = lazyRoute(() => import('@pages/Ops/Stock/Stock.page'));
export const OpsSetupPage = lazyRoute(() => import('@pages/Ops/Setup/OpsSetup.page'));

export const InviteEmployeePage = lazyRoute(
  () => import('@pages/Admin/Invite/InviteEmployee.page'),
);
export const AdminHomePage = lazyRoute(() => import('@pages/Admin/Home/AdminHome.page'));
export const RolesAccessPage = lazyRoute(() => import('@pages/Admin/Access/RolesAccess.page'));
export const AuditLogPage = lazyRoute(() => import('@pages/Admin/Audit/AuditLog.page'));
export const AdminReimbursementsPage = lazyRoute(
  () => import('@pages/Admin/Reimbursements/AdminReimbursements.page'),
);
export const OrgSettingsPage = lazyRoute(() => import('@pages/Admin/Settings/OrgSettings.page'));
