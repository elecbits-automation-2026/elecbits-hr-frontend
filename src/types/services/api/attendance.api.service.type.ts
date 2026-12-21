/** Wire types for the attendance API (mirrors the backend Zod schemas field for field). */

export type AttendanceDayStatus =
  | 'none'
  | 'weekend'
  | 'holiday'
  | 'leave'
  | 'half_leave'
  | 'wfh'
  | 'present'
  | 'half_day' // punched in, never out, auto-closed as half day
  | 'absent';

export type AttendanceSource = 'office' | 'remote' | 'regularized';

export type ApprovalStatus =
  'pending' | 'partially_approved' | 'approved' | 'declined' | 'cancelled';

/** Punctuality vs the official workday (the calendar's corner dots).
 *  'compensated' = came late (or left early) but worked the full scheduled
 *  hours, both dots render purple. */
export type CheckInTiming = 'ontime' | 'grace' | 'late' | 'compensated';

export type CheckOutTiming = 'ontime' | 'grace' | 'early' | 'compensated';

export interface AttendanceDay {
  date: string;
  status: AttendanceDayStatus;
  checkInAt: string | null;
  checkOutAt: string | null;
  source: AttendanceSource | null;
  workedHours: number | null;
  holidayName: string | null;
  leaveType: string | null;
  checkInTiming: CheckInTiming | null;
  checkOutTiming: CheckOutTiming | null;
  /** The punch fixes' accuracy in metres; null without a fix. */
  checkInAccuracyM: number | null;
  checkOutAccuracyM: number | null;
  /** When HR marked the day (source 'regularized'): why, and who. */
  regularizedReason: string | null;
  regularizedByName: string | null;
}

export interface AttendanceSummary {
  present: number;
  absent: number;
  leave: number;
  wfh: number;
  holiday: number;
  weekend: number;
  lateIns: number;
  earlyOuts: number;
  /** Days HR marked by hand (regularized) this month. */
  regularized: number;
}

export interface MyAttendance {
  month: string;
  days: AttendanceDay[];
  summary: AttendanceSummary;
  today: {
    date: string;
    checkedIn: boolean;
    checkedOut: boolean;
    checkInAt: string | null;
    checkOutAt: string | null;
    source: AttendanceSource | null;
    checkInTiming: CheckInTiming | null;
    checkOutTiming: CheckOutTiming | null;
  } | null;
}

export interface EmployeeAttendance {
  employee: { id: string; name: string; employeeCode: string };
  days: AttendanceDay[];
  summary: AttendanceSummary;
}

export interface Holiday {
  id: string;
  date: string;
  name: string;
}

export type RemoteWorkType = 'wfh' | 'client_visit' | 'remote';

export interface WfhRequest {
  id: string;
  employee: { id: string; name: string; employeeCode: string };
  type: RemoteWorkType;
  startDate: string;
  endDate: string;
  reason: string | null;
  status: ApprovalStatus;
  rmApprovedBy: string | null;
  hrApprovedBy: string | null;
  /** Names behind the filled slots, the queues show WHO approved. */
  rmApprovedByName: string | null;
  hrApprovedByName: string | null;
  decidedBy: string | null;
  decisionReason: string | null;
  createdAt: string;
}
