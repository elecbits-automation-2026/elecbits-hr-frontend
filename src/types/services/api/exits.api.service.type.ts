/** Wire types for the exits API (mirrors the backend Zod schemas field for field). */

import type { NamedRef } from '@typeDefs/services/api/common.api.service.type';

export type ExitKind = 'resignation' | 'termination';

export type ExitStatus =
  'submitted' | 'accepted' | 'relieved' | 'settled' | 'withdrawn' | 'cancelled';

export type ClearanceKind = 'hr' | 'manager' | 'ops' | 'payroll';

export interface ExitInterview {
  reason: string;
  liked: string;
  improve: string;
  managerRating: number;
  roleRating: number;
  recommend: boolean;
  wouldReturn: boolean;
  newWorkplace?: string;
  other?: string;
}

export interface FnfPreview {
  encashedElDays: number;
  leaveEncashment: number;
  gratuityYears: number;
  gratuity: number;
  noticePay: number;
  noticeRecovery: number;
  sickLopDays: number;
  sickLopDeduction: number;
  fnfRecovery: number;
  /** Outstanding loan / advance balance, recovered automatically. */
  loanBalance: number;
  recoveries: { id: string; label: string; amount: number; note: string | null }[];
  hasSalary: boolean;
}

export interface Exit {
  id: string;
  employee: {
    id: string;
    name: string;
    employeeCode: string;
    designation: string | null;
    department: string | null;
    dateOfJoining: string | null;
  };
  rm: NamedRef | null;
  kind: ExitKind;
  status: ExitStatus;
  reason: string;
  initiatedBy: NamedRef;
  noticeStartOn: string;
  noticeDays: number;
  proposedLastDay: string;
  lastWorkingDay: string;
  servedDays: number;
  shortfallDays: number;
  shortfallAction: 'waive' | 'recover' | null;
  shortfallReason: string | null;
  terminationMode: 'serve' | 'pay_in_lieu' | null;
  handoverPlan: string | null;
  acknowledgedBy: NamedRef | null;
  acknowledgedAt: string | null;
  acceptedBy: NamedRef | null;
  acceptedAt: string | null;
  closedBy: NamedRef | null;
  closedAt: string | null;
  closeReason: string | null;
  relievedAt: string | null;
  settledAt: string | null;
  clearances: {
    kind: ClearanceKind;
    clearedBy: NamedRef | null;
    clearedAt: string | null;
    note: string | null;
    opensOn: string | null;
  }[];
  interview: ExitInterview | null;
  interviewAt: string | null;
  holdings: {
    assets: { id: string; assetCode: string; name: string; loanDueOn: string | null }[];
    passes: { id: string; assetCode: string; name: string; returnOn: string }[];
  } | null;
  fnf: FnfPreview | null;
  /** Claims not paid yet, paid from the reimbursement sheet, not the F&F. */
  unpaidClaims: { count: number; total: number } | null;
  can: {
    withdraw: boolean;
    acknowledge: boolean;
    accept: boolean;
    cancel: boolean;
    clear: ClearanceKind[];
    interview: boolean;
    recoveries: boolean;
    documents: boolean;
  };
  createdAt: string;
}

/** GET /exits/mine, the resignation page. */
export interface MyExitPage {
  exit: Exit | null;
  noticeDays: number;
  defaultLastDay: string;
  interviewReasons: string[];
}
