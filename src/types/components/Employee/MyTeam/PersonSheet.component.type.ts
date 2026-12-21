/**
 * The minimum a caller must know about somebody to open their sheet, both
 * the My Team roster row and the HR People row satisfy it.
 */
export interface SheetPerson {
  id: string;
  name: string;
  employeeCode: string;
  designation: string | null;
  department: string | null;
  status: 'invited' | 'active' | 'exiting' | 'inactive';
  dateOfJoining: string | null;
}

/** Days counted on the sheet's attendance card, up to today. */
export interface SheetAttendanceCounts {
  present: number;
  wfh: number;
  half: number;
  leave: number;
  absent: number;
}

/** One stat tile at the top of the sheet. */
export interface SheetStat {
  n: string;
  label: string;
  tone?: string;
}
