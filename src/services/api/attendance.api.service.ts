import type {
  EmployeeAttendance,
  Holiday,
  MyAttendance,
  WfhRequest,
} from '@typeDefs/services/api/attendance.api.service.type';
import type { DecideLeaveInput } from '@typeDefs/services/api/leaves.api.service.type';
import { ATTENDANCE_ENDPOINTS } from '@constants/Common/api/attendance.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * Attendance: punches, classified month views, holidays, and the
 * RM-approved WFH request flow. Self views are keyed to
 * the caller server-side; the org view sits behind hrbp.attendance.
 */

// Geo policy: inside the office radius punches clean; inside the flag
// radius it records remote (flagged); beyond that the backend rejects the
// punch unless an approved remote-work request covers today.
// `accuracyM` lets the server refuse a fix too vague to judge (LOCATION_TOO_VAGUE).
export const checkIn = async (coords?: { lat: number; lng: number; accuracyM?: number }) =>
  (await api.post(ATTENDANCE_ENDPOINTS.checkIn, coords ?? {})).data;

export const checkOut = async (coords?: { lat: number; lng: number; accuracyM?: number }) =>
  (await api.post(ATTENDANCE_ENDPOINTS.checkOut, coords ?? {})).data;

export const me = async (month?: string): Promise<MyAttendance> =>
  (await api.get<MyAttendance>(ATTENDANCE_ENDPOINTS.me, { params: { month } })).data;

export const team = async (month?: string): Promise<EmployeeAttendance[]> =>
  (await api.get<EmployeeAttendance[]>(ATTENDANCE_ENDPOINTS.team, { params: { month } })).data;

export const org = async (
  month?: string,
  locationId?: string,
  departmentId?: string,
): Promise<EmployeeAttendance[]> =>
  (
    await api.get<EmployeeAttendance[]>(ATTENDANCE_ENDPOINTS.org, {
      params: { month, location: locationId, department: departmentId },
    })
  ).data;

// HR marks a missed day directly (regularized; attached single-day leave
// is revoked + refunded).
export const hrMark = async (input: {
  employeeId: string;
  date: string;
  checkInAt: string;
  checkOutAt: string;
  /** Required, shown to the employee and their manager on the day. */
  reason: string;
}) => (await api.post(ATTENDANCE_ENDPOINTS.hrMark, input)).data;

// CSV export (HRBP or PR), returns the raw CSV text.
export const exportCsv = async (
  month: string,
  departmentId?: string,
  locationId?: string,
): Promise<string> =>
  (
    await api.get<string>(ATTENDANCE_ENDPOINTS.export, {
      params: { month, department: departmentId, location: locationId },
      responseType: 'text',
      transformResponse: [(d) => d],
    })
  ).data;

export const holidays = async (year?: number): Promise<Holiday[]> =>
  (await api.get<Holiday[]>(ATTENDANCE_ENDPOINTS.holidays, { params: { year } })).data;

export const addHoliday = async (input: { date: string; name: string }): Promise<Holiday> =>
  (await api.post<Holiday>(ATTENDANCE_ENDPOINTS.holidays, input)).data;

export const removeHoliday = async (id: string): Promise<void> => {
  await api.delete(ATTENDANCE_ENDPOINTS.holidaysItem(id));
};

export const raiseWfh = async (input: {
  startDate: string;
  endDate: string;
  reason: string;
}): Promise<WfhRequest> => (await api.post<WfhRequest>(ATTENDANCE_ENDPOINTS.wfh, input)).data;

export const myWfh = async (): Promise<WfhRequest[]> =>
  (await api.get<WfhRequest[]>(ATTENDANCE_ENDPOINTS.wfhMine)).data;

export const teamWfh = async (): Promise<WfhRequest[]> =>
  (await api.get<WfhRequest[]>(ATTENDANCE_ENDPOINTS.wfhTeam)).data;

export const wfhQueue = async (): Promise<WfhRequest[]> =>
  (await api.get<WfhRequest[]>(ATTENDANCE_ENDPOINTS.wfhQueue)).data;

export const decideWfh = async (id: string, input: DecideLeaveInput): Promise<WfhRequest> =>
  (await api.post<WfhRequest>(ATTENDANCE_ENDPOINTS.wfhDecision(id), input)).data;

export const cancelWfh = async (id: string): Promise<WfhRequest> =>
  (await api.post<WfhRequest>(ATTENDANCE_ENDPOINTS.wfhCancel(id))).data;
