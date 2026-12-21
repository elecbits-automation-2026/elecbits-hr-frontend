/** Wire types for the me API (mirrors the backend Zod schemas field for field). */

import type { PermissionKey } from '@constants/Common/auth/permissions.generated';
import type { TeamPerson } from '@typeDefs/services/api/access.api.service.type';
import type { PersonRef } from '@typeDefs/services/api/common.api.service.type';
import type { ExitKind, ExitStatus } from '@typeDefs/services/api/exits.api.service.type';
import type { AssetStatus } from '@typeDefs/services/api/ops.api.service.type';

/** Which portal an account signs in to (`employees.portal_type`). */
export type PortalType = 'employee' | 'admin' | 'system';

export interface Me {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  employeeCode: string;
  status: 'invited' | 'active' | 'exiting' | 'inactive';
  departmentId: string | null;
  reportsTo: string | null;
  /** The organization this person works for: the id the /organizations routes take. */
  organizationId: string;
  // Overview (self-serve identity).
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  gender: string | null;
  dateOfBirth: string | null;
  // Company details (org-controlled).
  designation: string | null;
  employmentType: string | null;
  // Joining (org-controlled).
  dateOfJoining: string | null;
  confirmationDate: string | null;
  noticeDays: number | null;
  offerDate: string | null;
  // Contacts & address (self-serve).
  personalEmail: string | null;
  preferredContactEmail: 'company' | 'personal' | null;
  currentAddress: string | null;
  permanentAddress: string | null;
  /** Link to the person's work-update sheet. */
  workUpdateSheetLink: string | null;
  // Resolved org links.
  department: { id: string; name: string } | null;
  /** Where the employee is based (a company location). */
  location: {
    id: string;
    name: string;
    city: string | null;
    state: string | null;
    country: string | null;
  } | null;
  manager: PersonRef;
  /** Names of the roles held (e.g. ["Employee", "HRBP"]), labels only. */
  roles: string[];
  /**
   * Every permission key held after roles, groups and dependencies, what pages and
   * buttons show from (UX only; the backend checks every request). Empty for
   * admin accounts, who hold everything (see `portalType`).
   */
  permissions: PermissionKey[];
  /** The portal this account signs in to. */
  portalType: PortalType;
  /** Anyone routes to this person as RM or leave approver (Team-leaves nav). */
  hasReports: boolean;
  /** Reports to the Admin account: own requests self-approve, sets own goals. */
  selfGoverned: boolean;
  /** The HR department's head, or a TA RM with a hire to decide, shows Hiring approvals (UX only). */
  hiringApprover: boolean;
  /** Conducts a round on a live application, shows My interviews (UX only). */
  hasInterviews: boolean;
  /** Own onboarding still open (or about to start), or a report's is, shows Onboarding. */
  showOnboarding: boolean;
  /** The pages and tabs this person's permissions open (backend `me.navigation.ts`). */
  navigation: Navigation;
}

export type NavSection = 'employee' | 'hr' | 'admin';

export type NavGroupKey = 'me' | 'work' | 'team' | 'company' | 'hiring';

export type HrPortal = 'HRBP' | 'TA' | 'PR' | 'OPS';

export interface NavTab {
  key: string;
  label: string;
}

/** One page the caller may open; `tabs` are the tabs inside it they may open, in order. */
export interface NavPage {
  key: string;
  label: string;
  path: string;
  section: NavSection;
  group: NavGroupKey | null;
  portal: HrPortal[];
  end: boolean;
  tabs: NavTab[];
}

export interface Navigation {
  pages: NavPage[];
}

/** PATCH /me body, self-serve identity fields only (decision D3). */
export interface UpdateMeInput {
  firstName?: string;
  middleName?: string | null;
  lastName?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  phone?: string | null;
  personalEmail?: string | null;
  preferredContactEmail?: 'company' | 'personal' | null;
  currentAddress?: string | null;
  permanentAddress?: string | null;
  workUpdateSheetLink?: string | null;
}

/** GET /me/assets, an asset currently in the caller's custody. */
export interface MyAsset {
  id: string;
  assetCode: string;
  name: string;
  category: string | null;
  status: AssetStatus;
}

/** GET /me/exit, the caller's own exit record, if any. */
export interface MyExit {
  id: string;
  kind: ExitKind;
  status: ExitStatus;
  noticeStartOn: string;
  lastWorkingDay: string;
  interviewAt: string | null;
  settledAt: string | null;
}

/** The caller's reporting manager and the others who report to the same person. */
export interface MyTeam {
  /** Null at the top of the org. */
  manager: TeamPerson | null;
  teammates: TeamPerson[];
}

/** One person in the caller's chain, sanitized (no salary/personal data). */
export interface TeamMember {
  id: string;
  name: string;
  employeeCode: string;
  email: string;
  phone: string | null;
  designation: string | null;
  department: string | null;
  location: string | null;
  relation: 'report' | 'approver_only';
  /** Not-yet-active people show a status tag instead of an attendance chip. */
  status: 'invited' | 'active' | 'exiting';
  /** For the person sheet: tenure. Still no pay, no personal data. */
  dateOfJoining: string | null;
}
