import type { ReimbursementStatus } from '@typeDefs/services/api/reimbursements.api.service.type';

/** The reimbursement sheet's views and the claim statuses each one lists. */
export const SHEET_VIEWS: Record<string, { label: string; statuses: ReimbursementStatus[] }> = {
  toPay: { label: 'To pay', statuses: ['approved'] },
  paid: { label: 'Paid', statuses: ['paid'] },
  closed: { label: 'Declined / withdrawn', statuses: ['declined', 'cancelled'] },
};
