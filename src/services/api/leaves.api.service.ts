import type {
  CreateLeaveRequestInput,
  DecideLeaveInput,
  LeaveApprovalRoute,
  LeaveBalance,
  LeaveRequest,
  LeaveStatus,
} from '@typeDefs/services/api/leaves.api.service.type';
import { LEAVES_ENDPOINTS } from '@constants/Common/api/leaves.api.constants';
import { getFile } from '@services/api/file.api.service';
import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { api } from '@utils/axiosInstance';
/**
 * Leave requests. `/mine`, `/balances` and `/team` are self-scoped (the
 * backend keys them to the caller); the bare list is the HR queue behind
 * hrbp.leaves. A decision is approve/decline, the backend works out whether
 * the caller fills the RM slot, the HR slot, or both.
 */

/** Sick-leave medical certificate: the raw file as the body (like policy PDFs). */
export const uploadCertificate = async (id: string, file: File): Promise<LeaveRequest> =>
  (
    await api.put<LeaveRequest>(LEAVES_ENDPOINTS.certificate(id), file, {
      params: { filename: file.name },
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
    })
  ).data;

/** Open the certificate in a new tab. */
export const certificateFile = (id: string): Promise<DownloadedFile> =>
  getFile(LEAVES_ENDPOINTS.certificate(id), 'certificate');

export const listMine = async (): Promise<LeaveRequest[]> =>
  (await api.get<LeaveRequest[]>(LEAVES_ENDPOINTS.mine)).data;

export const balances = async (year?: number): Promise<LeaveBalance[]> =>
  (await api.get<LeaveBalance[]>(LEAVES_ENDPOINTS.balances, { params: { year } })).data;

/** Who a request of this type would go to (the same rule the backend raises with). */
export const approvalRoute = async (type: LeaveRequest['type']): Promise<LeaveApprovalRoute> =>
  (await api.get<LeaveApprovalRoute>(LEAVES_ENDPOINTS.approvalRoute, { params: { type } })).data;

/** Working days in a full-day range, the server's own count (working Saturdays, holidays). */
export const dayCount = async (
  startDate: string,
  endDate: string,
): Promise<{ days: number; sickCertificateAfterDays: number }> =>
  (await api.get(LEAVES_ENDPOINTS.dayCount, { params: { startDate, endDate } })).data;

export const create = async (input: CreateLeaveRequestInput): Promise<LeaveRequest> =>
  (await api.post<LeaveRequest>(LEAVES_ENDPOINTS.leaves, input)).data;

export const cancel = async (id: string): Promise<LeaveRequest> =>
  (await api.post<LeaveRequest>(LEAVES_ENDPOINTS.cancel(id))).data;

export const listTeam = async (): Promise<LeaveRequest[]> =>
  (await api.get<LeaveRequest[]>(LEAVES_ENDPOINTS.team)).data;

/** A report's balances (RM-or-HR, service-gated; menstrual never included). */
export const teamBalances = async (employeeId: string, year?: number): Promise<LeaveBalance[]> =>
  (await api.get<LeaveBalance[]>(LEAVES_ENDPOINTS.teamBalances(employeeId), { params: { year } }))
    .data;

export const listQueue = async (status?: LeaveStatus): Promise<LeaveRequest[]> =>
  (await api.get<LeaveRequest[]>(LEAVES_ENDPOINTS.leaves, { params: { status } })).data;

export const decide = async (id: string, input: DecideLeaveInput): Promise<LeaveRequest> =>
  (await api.post<LeaveRequest>(LEAVES_ENDPOINTS.decision(id), input)).data;
