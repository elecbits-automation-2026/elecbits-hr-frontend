/** Wire types for the reimbursements API (mirrors the backend Zod schemas field for field). */

/** `pending_rm` is history only (the RM step was removed 2026-11-05). */
export type ReimbursementStatus =
  | 'pending_rm'
  | 'pending_payroll'
  | 'pending_admin'
  | 'approved'
  | 'paid'
  | 'declined'
  | 'cancelled';

export interface ReimbursementClaim {
  id: string;
  employee: { id: string; name: string; employeeCode: string };
  department: string | null;
  spentOn: string;
  category: 'travel' | 'food' | 'internet_phone' | 'equipment' | 'other';
  description: string;
  amount: number;
  receiptNote: string | null;
  /** The uploaded receipt file, if any. */
  receipt: { fileName: string; uploadedAt: string } | null;
  status: ReimbursementStatus;
  /** PR's step. */
  payrollDecidedByName: string | null;
  payrollDecidedAt: string | null;
  adminDecidedByName: string | null;
  adminDecidedAt: string | null;
  declineReason: string | null;
  /** Paid from the reimbursement sheet: transfer date + bank reference. */
  paidOn: string | null;
  paymentRef: string | null;
  paidByName: string | null;
  /** YYYY-MM of the payroll run that paid it (claims before 2026-11-05). */
  paidInMonth: string | null;
  createdAt: string;
}

export interface CreateReimbursementInput {
  spentOn: string;
  category: ReimbursementClaim['category'];
  description: string;
  amount: number;
  receiptNote?: string;
}

export type PayslipCorrectionStatus = 'pending' | 'applied' | 'cancelled';

export type EmploymentType = 'intern' | 'permanent' | 'contract';
