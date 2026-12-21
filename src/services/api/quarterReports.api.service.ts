import type {
  QuarterCycle,
  QuarterReport,
  QuarterView,
} from '@typeDefs/services/api/quarterReports.api.service.type';
import { QUARTER_REPORTS_ENDPOINTS } from '@constants/Common/api/quarterReports.api.constants';
import { api } from '@utils/axiosInstance';
/** CGP quarter reports: HR closes a quarter, managers set final scores. */

export const cycles = async (): Promise<QuarterCycle[]> =>
  (await api.get<QuarterCycle[]>(QUARTER_REPORTS_ENDPOINTS.cycles)).data;

/** hrbp.people update, org. `early` closes the running quarter now. */
export const close = async (name: string, early: boolean): Promise<QuarterCycle> =>
  (await api.post<QuarterCycle>(QUARTER_REPORTS_ENDPOINTS.cyclesClose(name), { early })).data;

/** `as: 'rm'` = only the caller's own people (the personal board). */
export const view = async (name: string, opts?: { as: 'rm' }): Promise<QuarterView> =>
  (await api.get<QuarterView>(QUARTER_REPORTS_ENDPOINTS.cyclesItem(name), { params: opts })).data;

/** One person's reports (self, their manager, or HR reach). */
export const forPerson = async (employeeId: string): Promise<QuarterReport[]> =>
  (await api.get<QuarterReport[]>(QUARTER_REPORTS_ENDPOINTS.peopleItem(employeeId))).data;

export const mine = async (): Promise<QuarterReport[]> =>
  (await api.get<QuarterReport[]>(QUARTER_REPORTS_ENDPOINTS.mine)).data;

export const adjust = async (
  id: string,
  finalScore: number,
  reason: string,
): Promise<QuarterReport> =>
  (await api.patch<QuarterReport>(QUARTER_REPORTS_ENDPOINTS.score(id), { finalScore, reason }))
    .data;
