/** Wire types for the employees API (mirrors the backend Zod schemas field for field). */

import type { EmploymentType } from '@typeDefs/services/api/reimbursements.api.service.type';

/**
 * GET /me/salary, ME SCOPED: served only for the caller themselves; Payroll
 * reads others' via /employees/:id/salary (pr.payroll.compensation).
 */
export interface EmployeeSalary {
  ctc: string | null;
  payrollCostCenter: string | null;
  salaryCurrency: string;
  salaryMode: string | null;
  panNumber: string | null;
  uanNumber: string | null;
  esicIpNumber: string | null;
  providentFundAccount: string | null;
  employeeAdvanceAccount: string | null;
  bankName: string | null;
  bankAccountNo: string | null;
  ifscCode: string | null;
  // Structure (% of monthly gross; defaults 50/20) + recurring deductions.
  basicPercent: string | null;
  hraPercent: string | null;
  pfAmount: string | null;
  tdsAmount: string | null;
  professionalTaxAmount: string | null;
  otherDeductionAmount: string | null;
  /** CNPS % of the basic share, feeds the TDS calculator. */
  cnpsPercent: string | null;
  /**
   * Payroll's view only: true when the caller lacks pr.payroll.bank_details,
   * the bank fields then come back null and must not be sent back.
   */
  bankDetailsHidden?: boolean;
  /** Annual variable-pay target (payroll view only). */
  variablePay?: string | null;
}

/** PUT /employees/:id/salary, every field optional; null clears it. */
export interface UpdateEmployeeSalaryInput {
  ctc?: string | null;
  payrollCostCenter?: string | null;
  salaryCurrency?: string;
  salaryMode?: string | null;
  panNumber?: string | null;
  uanNumber?: string | null;
  esicIpNumber?: string | null;
  providentFundAccount?: string | null;
  employeeAdvanceAccount?: string | null;
  bankName?: string | null;
  bankAccountNo?: string | null;
  ifscCode?: string | null;
  basicPercent?: string | null;
  hraPercent?: string | null;
  pfAmount?: string | null;
  tdsAmount?: string | null;
  professionalTaxAmount?: string | null;
  otherDeductionAmount?: string | null;
  cnpsPercent?: string | null;
  variablePay?: string | null;
}

export interface Employee {
  id: string;
  name: string;
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  phone: string | null;
  employeeCode: string;
  email: string;
  departmentId: string | null;
  /** The department's name (list / get / incomplete records). */
  departmentName?: string | null;
  reportsTo: string | null;
  status: 'invited' | 'active' | 'exiting' | 'inactive';
  /** Where the person is based (a company location), with its name. */
  locationId: string | null;
  locationName: string | null;
  /** The job title from the designation list, with its name. */
  designationId: string | null;
  designationName: string | null;
  employmentType: string | null;
  dateOfJoining: string | null;
  offerDate: string | null;
  confirmationDate: string | null;
  noticeDays: number | null;
  // Personal profile details, filled by the person (Profile) or by HR (edit).
  gender: string | null;
  dateOfBirth: string | null;
  personalEmail: string | null;
  preferredContactEmail: 'company' | 'personal' | null;
  currentAddress: string | null;
  permanentAddress: string | null;
  workUpdateSheetLink: string | null;
  createdAt: string;
}

/** PATCH /employees/:id body: any create field, plus the personal profile details. */
export type UpdateEmployeeInput = Partial<CreateEmployeeInput> & {
  gender?: string | null;
  dateOfBirth?: string | null;
  personalEmail?: string | null;
  preferredContactEmail?: 'company' | 'personal' | null;
  currentAddress?: string | null;
  permanentAddress?: string | null;
  workUpdateSheetLink?: string | null;
};

/** POST /employees body, mirrors the backend's strict createEmployeeSchema. */
export interface CreateEmployeeInput {
  firstName: string;
  middleName?: string;
  lastName?: string;
  email: string;
  employeeCode: string;
  phone?: string;
  departmentId?: string;
  locationId?: string;
  reportsTo: string;
  status?: 'active' | 'inactive';
  designationId?: string;
  employmentType?: EmploymentType;
  dateOfJoining?: string;
  offerDate?: string;
  confirmationDate?: string;
  noticeDays?: number;
}

/** POST /employees/invite body, the Admin access-first door (D1–D4). */
export interface InviteEmployeeInput {
  email: string;
  name: string;
  reportsTo: string;
  locationId?: string;
  /** Roles given beside the Employee role every new employee gets. */
  roleIds: string[];
  dateOfJoining?: string;
  departmentId?: string;
  designationId?: string;
}

/** The single-use claim link payload, the token is shown exactly once. */
export interface ClaimInfo {
  token: string;
  expiresAt: string;
}

/** Create/invite responses carry the one-time claim token for the link. */
export type EmployeeWithClaim = Employee & { claim?: ClaimInfo };

/** HR's incomplete-records strip: a live record + the intake details it lacks. */
export interface IncompleteRecord {
  employee: Employee;
  missing: Array<'dateOfJoining' | 'departmentId' | 'designationId'>;
  /** No manager set, or the manager on record has left. */
  managerIssue: 'none' | 'left' | null;
}

/** One person as parsed from HR's import CSV, the server validates every cell. */
export interface ImportEmployeeRow {
  email: string;
  name: string;
  managerEmail: string;
  dateOfJoining?: string;
  department?: string;
  designation?: string;
}

export interface ImportEmployeesResult {
  dryRun: boolean;
  /** Only a fully valid file is imported (all or nothing). */
  valid: boolean;
  rows: Array<{ line: number; email: string; name: string; errors: string[] }>;
  /** Real run only, the one-time claim tokens. */
  created: Array<{
    name: string;
    email: string;
    employeeCode: string;
    claimToken: string;
    claimExpiresAt: string;
  }>;
}
