import type {
  AnnexureInput,
  CompensationPerson,
  CreateLoanInput,
  Loan,
  LoanDetail,
  GenerateRunResult,
  MyPayslip,
  PayrollRun,
  PayslipCorrection,
  SalaryAnnexure,
  Payslip,
  TdsEstimate,
  UpdatePayslipInput,
  UpdateTdsInput,
} from '@typeDefs/services/api/payroll.api.service.type';
import { PAYROLL_ENDPOINTS } from '@constants/Pr/api/payroll.api.constants';
import { getFile } from '@services/api/file.api.service';
import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { api } from '@utils/axiosInstance';

/**
 * Payroll runs + payslips (PR portal, pr.payroll). `/payslips/mine` is
 * me-scoped: an employee only ever sees their own, and only after a run is
 * finalized.
 */

export const listRuns = async (): Promise<PayrollRun[]> =>
  (await api.get<PayrollRun[]>(PAYROLL_ENDPOINTS.runs)).data;

export const createRun = async (month: string): Promise<GenerateRunResult> =>
  (await api.post<GenerateRunResult>(PAYROLL_ENDPOINTS.runs, { month })).data;

export const getRun = async (id: string): Promise<{ run: PayrollRun; payslips: Payslip[] }> =>
  (await api.get<{ run: PayrollRun; payslips: Payslip[] }>(PAYROLL_ENDPOINTS.runsItem(id))).data;

export const regenerate = async (id: string): Promise<GenerateRunResult> =>
  (await api.post<GenerateRunResult>(PAYROLL_ENDPOINTS.runsRegenerate(id))).data;

export const updatePayslip = async (
  runId: string,
  payslipId: string,
  input: UpdatePayslipInput,
): Promise<Payslip> =>
  (await api.patch<Payslip>(PAYROLL_ENDPOINTS.runsPayslipsItem(runId, payslipId), input)).data;

export const finalize = async ({
  id,
  early = false,
}: {
  id: string;
  early?: boolean;
}): Promise<PayrollRun> =>
  (await api.post<PayrollRun>(PAYROLL_ENDPOINTS.runsFinalize(id), { early })).data;

export const markPaid = async (id: string): Promise<PayrollRun> =>
  (await api.post<PayrollRun>(PAYROLL_ENDPOINTS.runsMarkPaid(id))).data;

export const deleteRun = async (id: string): Promise<void> => {
  await api.delete(PAYROLL_ENDPOINTS.runsItem(id));
};

/** Post-finalize corrections (pr.payroll). */
export const corrections = async (): Promise<PayslipCorrection[]> =>
  (await api.get<PayslipCorrection[]>(PAYROLL_ENDPOINTS.corrections)).data;

export const addCorrection = async (
  payslipId: string,
  input: { amount: number; reason: string },
): Promise<PayslipCorrection> =>
  (await api.post<PayslipCorrection>(PAYROLL_ENDPOINTS.payslipsCorrections(payslipId), input)).data;

export const cancelCorrection = async (id: string): Promise<PayslipCorrection> =>
  (await api.post<PayslipCorrection>(PAYROLL_ENDPOINTS.correctionsCancel(id))).data;

/** Own published payslip as a PDF. */
export const myPayslipPdf = (payslipId: string): Promise<DownloadedFile> =>
  getFile(PAYROLL_ENDPOINTS.payslipsMinePdf(payslipId), 'payslip.pdf');

/** Any slip of a run (drafts come watermarked), pr.payroll. */
export const runPayslipPdf = (runId: string, payslipId: string): Promise<DownloadedFile> =>
  getFile(PAYROLL_ENDPOINTS.runsPayslipsPdf(runId, payslipId), 'payslip.pdf');

export const myPayslips = async (): Promise<MyPayslip[]> =>
  (await api.get<MyPayslip[]>(PAYROLL_ENDPOINTS.payslipsMine)).data;

/** Compensation people list, everyone payroll may set a salary for. */
export const people = async (): Promise<CompensationPerson[]> =>
  (await api.get<CompensationPerson[]>(PAYROLL_ENDPOINTS.people)).data;

/** TDS calculator, behind pr.payroll.compensation (shows annual CTC). */
export const tdsEstimates = async (): Promise<TdsEstimate[]> =>
  (await api.get<TdsEstimate[]>(PAYROLL_ENDPOINTS.tds)).data;

export const updateTds = async (employeeId: string, input: UpdateTdsInput): Promise<TdsEstimate> =>
  (await api.patch<TdsEstimate>(PAYROLL_ENDPOINTS.tdsItem(employeeId), input)).data;

/** Salary annexure (offer breakup), pure calculator, nothing stored. */
export const annexure = async (input: AnnexureInput): Promise<SalaryAnnexure> =>
  (await api.get<SalaryAnnexure>(PAYROLL_ENDPOINTS.annexure, { params: input })).data;

// Loans & advances (pr.payroll.compensation; own loans are me-scope).
export const loans = async (): Promise<Loan[]> =>
  (await api.get<Loan[]>(PAYROLL_ENDPOINTS.loans)).data;

export const loan = async (id: string): Promise<LoanDetail> =>
  (await api.get<LoanDetail>(PAYROLL_ENDPOINTS.loansItem(id))).data;

export const createLoan = async (input: CreateLoanInput): Promise<LoanDetail> =>
  (await api.post<LoanDetail>(PAYROLL_ENDPOINTS.loans, input)).data;

export const updateLoan = async (
  id: string,
  input: { interestRatePct?: number; monthsLeft?: number; note?: string },
): Promise<LoanDetail> =>
  (await api.patch<LoanDetail>(PAYROLL_ENDPOINTS.loansItem(id), input)).data;

export const closeLoan = async (id: string, note: string): Promise<LoanDetail> =>
  (await api.post<LoanDetail>(PAYROLL_ENDPOINTS.loansClose(id), { note })).data;

export const myLoans = async (): Promise<Loan[]> =>
  (await api.get<Loan[]>(PAYROLL_ENDPOINTS.loansMine)).data;

export const myLoan = async (id: string): Promise<LoanDetail> =>
  (await api.get<LoanDetail>(PAYROLL_ENDPOINTS.loansMineItem(id))).data;
