/**
 * Every path in the app, named once. Components link through these constants
 * so a URL change is a one-line edit, not a grep.
 */

// Public
export const AUTH_ROUTE = '/auth';

// Employee (everyone)
export const HOME_ROUTE = '/';
/** Every signed-in URL starts with the person's portal prefix (me.portalType). */
export const EMPLOYEE_PORTAL_ROUTE = '/employee';
export const SYSTEM_PORTAL_ROUTE = '/system';
export const PROFILE_ROUTE = '/profile';
export const MY_TEAM_ROUTE = '/my-team';
export const MY_ASSETS_ROUTE = '/my-assets';
export const MY_LEAVES_ROUTE = '/my-leaves';
/** Tabs of My team now (the old /team-leaves URL redirects here). */
export const TEAM_LEAVES_ROUTE = '/my-team?tab=leave';
export const MY_ATTENDANCE_ROUTE = '/my-attendance';
export const MY_PAYSLIPS_ROUTE = '/my-payslips';
export const REIMBURSEMENTS_ROUTE = '/reimbursements';
/** Employee directory + organization tree (?tab=). */
export const ORG_ROUTE = '/org';
export const orgEmployeeRoute = (employeeId: string) => `${ORG_ROUTE}/employees/${employeeId}`;
export const POLICIES_ROUTE = '/policies';
export const ONBOARDING_ROUTE = '/onboarding';
export const RECOGNITION_ROUTE = '/recognition';
export const GROWTH_ROUTE = '/growth';
export const PERFORMANCE_ROUTE = '/performance';
export const DAILY_KPI_ROUTE = '/daily-kpi';
/** A tab of My team now (the old /team-attendance URL redirects here). */
export const TEAM_ATTENDANCE_ROUTE = '/my-team?tab=attendance';
export const RESIGNATION_ROUTE = '/resignation';
/** Concerns + open door + session requests, one page with tabs (?tab=). */
export const GRIEVANCES_ROUTE = '/grievances';
/** Old homes, redirect to the Grievances tabs. */
export const CONCERNS_ROUTE = '/concerns';
export const CONCERNS_FOLLOW_UP_ROUTE = '/concerns/follow-up';
export const HIRING_PLAN_ROUTE = '/hiring/plan';
export const HIRING_APPROVALS_ROUTE = '/hiring/approvals';
export const HIRING_INTERVIEWS_ROUTE = '/hiring/interviews';
/** HRBP's handover list of people TA hired (workflow deck step 16). */
export const HIRING_JOINERS_ROUTE = '/hiring/joiners';

// HR console, the four HR sections (HRBP / TA / PR / OPS), opened by permissions
export const HR_ROUTE = '/hr';
export const HR_PEOPLE_ROUTE = '/hr/people';
export const HR_ORG_ROUTE = '/hr/org-structure';
export const HR_DEPARTMENTS_ROUTE = '/hr/departments';
export const HR_DESIGNATIONS_ROUTE = '/hr/designations';
export const HR_LOCATIONS_ROUTE = '/hr/locations';
export const HR_EMPLOYEE_DOCUMENTS_ROUTE = '/hr/employee-documents';
export const HR_TRAININGS_ROUTE = '/hr/trainings';
export const HR_EXITS_ROUTE = '/hr/exits';
export const HR_LEAVES_ROUTE = '/hr/leaves';
export const HR_ATTENDANCE_ROUTE = '/hr/attendance';
export const HR_POLICIES_ROUTE = '/hr/policies';
export const HR_ONBOARDING_ROUTE = '/hr/onboarding';
export const HR_QUARTER_REPORTS_ROUTE = '/hr/quarter-reports';
export const HR_HIRING_ROUTE = '/hr/hiring';
export const HR_CANDIDATES_ROUTE = '/hr/candidates';
export const HR_PAYROLL_ROUTE = '/hr/payroll';
export const HR_ASSETS_ROUTE = '/hr/assets';
export const HR_ASSET_REQUESTS_ROUTE = '/hr/asset-requests';
export const HR_GATE_PASSES_ROUTE = '/hr/gate-passes';
export const HR_STOCK_ROUTE = '/hr/stock';
export const HR_OPS_SETUP_ROUTE = '/hr/ops-setup';

// Admin console (Owner / SuperAdmin)
export const ADMIN_ROUTE = '/admin';
export const ADMIN_INVITE_ROUTE = '/admin/invite';
export const ADMIN_ACCESS_ROUTE = '/admin/access';
export const ADMIN_AUDIT_ROUTE = '/admin/audit-log';
export const ADMIN_SETTINGS_ROUTE = '/admin/settings';
export const ADMIN_HIRING_APPROVALS_ROUTE = '/admin/hiring-approvals';
export const ADMIN_REIMBURSEMENTS_ROUTE = '/admin/reimbursements';
