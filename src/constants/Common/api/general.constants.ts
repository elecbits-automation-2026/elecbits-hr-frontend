import { ACCESS_ENDPOINTS } from '@constants/Admin/api/access.api.constants';
import { AUTH_ENDPOINTS } from '@constants/Common/api/auth.api.constants';
import { ATTENDANCE_ENDPOINTS } from '@constants/Common/api/attendance.api.constants';
import { CAREER_ENDPOINTS } from '@constants/Employee/api/career.api.constants';
import { DAILY_KPI_ENDPOINTS } from '@constants/Employee/api/dailyKpi.api.constants';
import { DEPARTMENTS_ENDPOINTS } from '@constants/Common/api/departments.api.constants';
import { DESIGNATIONS_ENDPOINTS } from '@constants/Common/api/designations.api.constants';
import { EMAIL_ENDPOINTS } from '@constants/Admin/api/email.api.constants';
import { EMPLOYEE_DOCUMENTS_ENDPOINTS } from '@constants/Common/api/employeeDocuments.api.constants';
import { EMPLOYEES_ENDPOINTS } from '@constants/Common/api/employees.api.constants';
import { EXITS_ENDPOINTS } from '@constants/Common/api/exits.api.constants';
import { FEEDBACK_ENDPOINTS } from '@constants/Employee/api/feedback.api.constants';
import { JOBS_ENDPOINTS } from '@constants/Admin/api/jobs.api.constants';
import { LEAVES_ENDPOINTS } from '@constants/Common/api/leaves.api.constants';
import { LOCATIONS_ENDPOINTS } from '@constants/Common/api/locations.api.constants';
import { ME_ENDPOINTS } from '@constants/Common/api/me.api.constants';
import { NOTIFICATIONS_ENDPOINTS } from '@constants/Common/api/notifications.api.constants';
import { ONBOARDING_DETAILS_ENDPOINTS } from '@constants/Common/api/onboardingDetails.api.constants';
import { OPEN_DOOR_ENDPOINTS } from '@constants/Employee/api/openDoor.api.constants';
import { OPS_ENDPOINTS } from '@constants/Ops/api/ops.api.constants';
import { ORGANIZATIONS_ENDPOINTS } from '@constants/Employee/api/organizations.api.constants';
import { PAYROLL_ENDPOINTS } from '@constants/Pr/api/payroll.api.constants';
import { PERFORMANCE_ENDPOINTS } from '@constants/Employee/api/performance.api.constants';
import { PIP_ENDPOINTS } from '@constants/Common/api/pip.api.constants';
import { POLICIES_ENDPOINTS } from '@constants/Common/api/policies.api.constants';
import { PRIVACY_ENDPOINTS } from '@constants/Common/api/privacy.api.constants';
import { PROBATION_ENDPOINTS } from '@constants/Common/api/probation.api.constants';
import { QUARTER_REPORTS_ENDPOINTS } from '@constants/Common/api/quarterReports.api.constants';
import { RECOGNITIONS_ENDPOINTS } from '@constants/Employee/api/recognitions.api.constants';
import { REIMBURSEMENTS_ENDPOINTS } from '@constants/Common/api/reimbursements.api.constants';

/** The API root every endpoint is relative to. `VITE_API_URL` has no /api/v1 (see .env.example). */
export const API_BASE_URL = `${import.meta.env.VITE_API_URL ?? 'http://localhost:4000'}/api/v1`;

/** Every endpoint, by domain. Services import their own domain's constant directly. */
export const API_ENDPOINTS = {
  access: ACCESS_ENDPOINTS,
  attendance: ATTENDANCE_ENDPOINTS,
  auth: AUTH_ENDPOINTS,
  career: CAREER_ENDPOINTS,
  dailyKpi: DAILY_KPI_ENDPOINTS,
  departments: DEPARTMENTS_ENDPOINTS,
  designations: DESIGNATIONS_ENDPOINTS,
  email: EMAIL_ENDPOINTS,
  employeeDocuments: EMPLOYEE_DOCUMENTS_ENDPOINTS,
  employees: EMPLOYEES_ENDPOINTS,
  exits: EXITS_ENDPOINTS,
  feedback: FEEDBACK_ENDPOINTS,
  jobs: JOBS_ENDPOINTS,
  leaves: LEAVES_ENDPOINTS,
  locations: LOCATIONS_ENDPOINTS,
  me: ME_ENDPOINTS,
  notifications: NOTIFICATIONS_ENDPOINTS,
  onboardingDetails: ONBOARDING_DETAILS_ENDPOINTS,
  openDoor: OPEN_DOOR_ENDPOINTS,
  ops: OPS_ENDPOINTS,
  organizations: ORGANIZATIONS_ENDPOINTS,
  payroll: PAYROLL_ENDPOINTS,
  performance: PERFORMANCE_ENDPOINTS,
  pip: PIP_ENDPOINTS,
  policies: POLICIES_ENDPOINTS,
  privacy: PRIVACY_ENDPOINTS,
  probation: PROBATION_ENDPOINTS,
  quarterReports: QUARTER_REPORTS_ENDPOINTS,
  recognitions: RECOGNITIONS_ENDPOINTS,
  reimbursements: REIMBURSEMENTS_ENDPOINTS,
} as const;
