/** Wire types for the leaves API (mirrors the backend Zod schemas field for field). */

/** Raisable types per the leave policy v1; `casual` survives only in history. */
export type LeaveType =
  'sick' | 'earned' | 'menstrual' | 'vacation_family' | 'compassionate' | 'unpaid' | 'casual';

export type LeaveDayPart = 'full' | 'first_half' | 'second_half';

export type LeaveStatus = 'pending' | 'partially_approved' | 'approved' | 'declined' | 'cancelled';

export interface LeaveRequest {
  id: string;
  employee: { id: string; name: string; employeeCode: string };
  type: LeaveType;
  startDate: string;
  endDate: string;
  dayPart: LeaveDayPart;
  days: number;
  reason: string | null;
  status: LeaveStatus;
  rmRequired: boolean;
  /** False when the requester is an HRBP, their RM's approval suffices. */
  hrRequired: boolean;
  rmApprovedBy: string | null;
  rmApprovedAt: string | null;
  hrApprovedBy: string | null;
  hrApprovedAt: string | null;
  /** Names behind the filled slots, the queues show WHO approved. */
  rmApprovedByName: string | null;
  hrApprovedByName: string | null;
  decidedBy: string | null;
  decisionReason: string | null;
  /** Exit module: 3+ sick days during notice need a certificate, or they're LOP in the F&F. */
  certificateNeeded: boolean;
  certificate: { fileName: string; uploadedAt: string } | null;
  createdAt: string;
}

/**
 * `allocated`/`remaining` are null for uncapped types (unpaid). `allocated`
 * is the ACCRUED-TO-DATE grant for earned/menstrual; `opening` is earned's
 * carry-forward, `remaining` already applies the 30-day effective cap.
 */
export interface LeaveBalance {
  type: LeaveType;
  year: number;
  allocated: number | null;
  opening: number;
  used: number;
  remaining: number | null;
}

/** Who a request of a type would go to, the leave form's preview line. */
export interface LeaveApprovalRoute {
  selfApproved: boolean;
  rm: { id: string; name: string } | null;
  hr: boolean;
}

export interface CreateLeaveRequestInput {
  type: LeaveType;
  startDate: string;
  endDate: string;
  dayPart?: LeaveDayPart;
  reason?: string;
}

export interface DecideLeaveInput {
  decision: 'approve' | 'decline';
  reason?: string;
}
