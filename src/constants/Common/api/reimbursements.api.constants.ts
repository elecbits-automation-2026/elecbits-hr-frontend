/** reimbursements endpoints, relative to API_BASE_URL (`/api/v1`). */
export const REIMBURSEMENTS_ENDPOINTS = {
  mine: '/reimbursements/mine',
  reimbursements: '/reimbursements',
  bankFile: '/reimbursements/bank-file',
  markPaid: '/reimbursements/mark-paid',
  decision: (id: string | number) => `/reimbursements/${id}/decision`,
  cancel: (id: string | number) => `/reimbursements/${id}/cancel`,
  receipt: (id: string | number) => `/reimbursements/${id}/receipt`,
} as const;
