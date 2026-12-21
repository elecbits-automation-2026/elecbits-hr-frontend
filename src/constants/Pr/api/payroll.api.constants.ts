/** payroll endpoints, relative to API_BASE_URL (`/api/v1`). */
export const PAYROLL_ENDPOINTS = {
  runs: '/payroll/runs',
  runsItem: (id: string | number) => `/payroll/runs/${id}`,
  runsRegenerate: (id: string | number) => `/payroll/runs/${id}/regenerate`,
  runsPayslipsItem: (runId: string | number, payslipId: string | number) =>
    `/payroll/runs/${runId}/payslips/${payslipId}`,
  runsFinalize: (id: string | number) => `/payroll/runs/${id}/finalize`,
  runsMarkPaid: (id: string | number) => `/payroll/runs/${id}/mark-paid`,
  corrections: '/payroll/corrections',
  payslipsCorrections: (payslipId: string | number) => `/payroll/payslips/${payslipId}/corrections`,
  correctionsCancel: (id: string | number) => `/payroll/corrections/${id}/cancel`,
  payslipsMinePdf: (payslipId: string | number) => `/payroll/payslips/mine/${payslipId}/pdf`,
  runsPayslipsPdf: (runId: string | number, payslipId: string | number) =>
    `/payroll/runs/${runId}/payslips/${payslipId}/pdf`,
  payslipsMine: '/payroll/payslips/mine',
  people: '/payroll/people',
  tds: '/payroll/tds',
  tdsItem: (employeeId: string | number) => `/payroll/tds/${employeeId}`,
  annexure: '/payroll/annexure',
  loans: '/payroll/loans',
  loansItem: (id: string | number) => `/payroll/loans/${id}`,
  loansClose: (id: string | number) => `/payroll/loans/${id}/close`,
  loansMine: '/payroll/loans/mine',
  loansMineItem: (id: string | number) => `/payroll/loans/mine/${id}`,
} as const;
