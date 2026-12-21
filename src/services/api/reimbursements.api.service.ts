import type {
  CreateReimbursementInput,
  ReimbursementClaim,
  ReimbursementStatus,
} from '@typeDefs/services/api/reimbursements.api.service.type';
import { REIMBURSEMENTS_ENDPOINTS } from '@constants/Common/api/reimbursements.api.constants';
import { getFile } from '@services/api/file.api.service';
import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { api } from '@utils/axiosInstance';
/**
 * Reimbursement claims: the employee claims, PR then the Admin account
 * approve (a PR person's own claim: Admin only), and approved claims are paid
 * by bank transfer from the reimbursement sheet, not on the payslip.
 */

export const mine = async (): Promise<ReimbursementClaim[]> =>
  (await api.get<ReimbursementClaim[]>(REIMBURSEMENTS_ENDPOINTS.mine)).data;

/** PR / Admin: every claim by status, and `month` = approved in that month. */
export const queue = async (
  filter: { statuses?: ReimbursementStatus[]; month?: string } = {},
): Promise<ReimbursementClaim[]> =>
  (
    await api.get<ReimbursementClaim[]>(REIMBURSEMENTS_ENDPOINTS.reimbursements, {
      params: {
        ...(filter.statuses?.length ? { status: filter.statuses.join(',') } : {}),
        ...(filter.month ? { month: filter.month } : {}),
      },
    })
  ).data;

/** Download the Excel bank file of approved, unpaid claims. */
export const bankFile = (month?: string): Promise<DownloadedFile> =>
  getFile(
    REIMBURSEMENTS_ENDPOINTS.bankFile,
    `reimbursements-${month ?? new Date().toLocaleDateString('en-CA').slice(0, 7)}.xlsx`,
    { params: month ? { month } : {} },
  );

/** After the transfer: approved claims become paid (all or none). */
export const markPaid = async (input: {
  claimIds: string[];
  paidOn: string;
  reference: string;
}): Promise<{ paid: number; total: number }> =>
  (await api.post<{ paid: number; total: number }>(REIMBURSEMENTS_ENDPOINTS.markPaid, input)).data;

export const create = async (input: CreateReimbursementInput): Promise<ReimbursementClaim> =>
  (await api.post<ReimbursementClaim>(REIMBURSEMENTS_ENDPOINTS.reimbursements, input)).data;

export const decide = async (
  id: string,
  input: { decision: 'approve' | 'decline'; reason?: string },
): Promise<ReimbursementClaim> =>
  (await api.post<ReimbursementClaim>(REIMBURSEMENTS_ENDPOINTS.decision(id), input)).data;

export const cancel = async (id: string): Promise<ReimbursementClaim> =>
  (await api.post<ReimbursementClaim>(REIMBURSEMENTS_ENDPOINTS.cancel(id))).data;

/** The claimant attaches (or replaces) the receipt, PDF, JPG or PNG. */
export const uploadReceipt = async (id: string, file: File): Promise<ReimbursementClaim> =>
  (
    await api.put<ReimbursementClaim>(REIMBURSEMENTS_ENDPOINTS.receipt(id), file, {
      params: { filename: file.name },
      headers: { 'Content-Type': file.type || 'application/octet-stream' },
    })
  ).data;

/** Open the receipt in a new tab (claimant, PR, Admin). */
export const receiptFile = (id: string): Promise<DownloadedFile> =>
  getFile(REIMBURSEMENTS_ENDPOINTS.receipt(id), 'receipt');
