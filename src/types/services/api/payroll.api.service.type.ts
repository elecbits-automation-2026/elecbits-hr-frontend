/** Wire types for the payroll API (mirrors the backend Zod schemas field for field). */

import type { PayslipCorrectionStatus } from '@typeDefs/services/api/reimbursements.api.service.type';

export type PayrollRunStatus = 'draft' | 'finalized' | 'paid';

export interface PayrollRun {
  id: string;
  month: string;
  status: PayrollRunStatus;
  payslipCount: number;
  netTotal: number;
  createdAt: string;
  finalizedAt: string | null;
  paidAt: string | null;
}

export interface Payslip {
  id: string;
  runId: string;
  employee: { id: string; name: string; employeeCode: string };
  // No `ctc`: annual compensation stays behind pr.payroll.compensation (M6).
  currency: string;
  /** The Basic / HRA split (% of the prorated month), from the salary record. */
  basicPercent: number;
  hraPercent: number;
  /** ERP-sheet model: CTC/12, prorated over a fixed 30-day base. */
  monthlyGross: number;
  basic: number;
  hra: number;
  lta: number;
  specialAllowance: number;
  workingDays: number;
  lopDays: number;
  lopAmount: number;
  /** Absence auto-covered from the earned balance at month end. */
  autoElDays: number;
  autoSlDays: number;
  autoClDays: number;
  lopOverridden: boolean;
  /** PF and ESIC (both sides) and PT are computed by the engine, read-only. */
  pf: number;
  pfEmployer: number;
  esicEmployee: number;
  esicEmployer: number;
  tds: number;
  professionalTax: number;
  otherDeduction: number;
  healthInsurance: number;
  cnpsEmployer: number;
  reimbursement: number;
  performanceBonus: number;
  /** Approved R&R awards from the previous month (read-only). */
  recognitionBonus: number;
  otherBonus: number;
  leaveEncashment: number;
  advance: number;
  /** Full & final (exit module): set only on the slip that settles an exit. */
  exitId: string | null;
  encashedElDays: number;
  gratuityYears: number;
  gratuity: number;
  noticePay: number;
  noticeRecovery: number;
  sickLopDays: number;
  sickLopDeduction: number;
  fnfRecovery: number;
  /** Loan / advance EMIs this month (the whole balance on an F&F slip). */
  loanEmi: number;
  earningsTotal: number;
  deductionsTotal: number;
  netPay: number;
  /** The approved claims behind `reimbursement`. */
  reimbursementClaims: Array<{
    id: string;
    spentOn: string;
    category: string;
    description: string;
    amount: number;
  }>;
  /** Signed total of corrections to earlier slips carried by this one. */
  correction: number;
  /** The PT state the slip was taxed under (null = no PT). */
  ptState: string | null;
  /** The corrections behind `correction` (pending ones while a draft). */
  corrections: Array<{ id: string; sourceMonth: string; amount: number; reason: string }>;
  /** Corrections recorded AGAINST this slip, and the month that pays each. */
  correctedBy: Array<{
    id: string;
    amount: number;
    reason: string;
    status: PayslipCorrectionStatus;
    appliedMonth: string | null;
  }>;
  /** Net + reimbursement/bonuses/encashment/advance + correction, what gets paid. */
  finalPay: number;
}

/** A post-finalize correction as the PR console lists it. */
export interface PayslipCorrection {
  id: string;
  employee: { id: string; name: string; employeeCode: string };
  sourcePayslipId: string;
  sourceMonth: string;
  /** + pays more, − recovers. */
  amount: number;
  reason: string;
  status: PayslipCorrectionStatus;
  appliedMonth: string | null;
  createdByName: string;
  createdAt: string;
}

export interface MyPayslip extends Payslip {
  month: string;
  runStatus: PayrollRunStatus;
}

export interface GenerateRunResult {
  run: PayrollRun;
  payslips: Payslip[];
  skipped: Array<{ id: string; name: string; employeeCode: string }>;
}

export interface UpdatePayslipInput {
  lopDays?: number;
  tds?: number;
  otherDeduction?: number;
  healthInsurance?: number;
  cnpsEmployer?: number;
  performanceBonus?: number;
  otherBonus?: number;
  leaveEncashment?: number;
  advance?: number;
}

/** GET /payroll/people, who payroll may put on payroll (invited included). */
export interface CompensationPerson {
  id: string;
  name: string;
  employeeCode: string;
  status: 'invited' | 'active' | 'exiting';
}

export interface TdsEstimate {
  employee: { id: string; name: string; employeeCode: string };
  ctc: number;
  dateOfJoining: string | null;
  fyClose: string;
  fyMonths: number;
  payrollMonthsRemaining: number;
  cnpsPercent: number;
  fyCtc: number;
  cnpsAmount: number;
  stdDeduction: number;
  employerPfAnnual: number;
  /** Annual variable-pay target (0 when unset). */
  variablePay: number;
  /** Its FY share, part of taxable income. */
  fyVariablePay: number;
  taxableIncome: number;
  /** Surcharge above ₹50L, before cess (marginal relief applied). */
  surcharge: number;
  /** (New-regime slabs + surcharge) × 1.04 cess; zero up to the 12L rebate line. */
  totalTax: number;
  tdsPerMonth: number;
  tdsAlreadyDeducted: number;
  /** (totalTax − already) ÷ months left, what to apply going forward. */
  revisedTdsPerMonth: number;
  /** What drafts currently pick up (employee_salary.tds_amount). */
  currentTdsAmount: number;
}

export interface UpdateTdsInput {
  tdsAmount?: number;
  cnpsPercent?: number;
}

/** Inputs for the salary annexure (offer breakup) calculator. */
export interface AnnexureInput {
  /** ANNUAL CTC in ₹. */
  ctc: number;
  /** The PT state from payroll.ptStates; omitted = no PT. */
  ptState?: string;
  /** ANNUAL variable-pay target, joins taxable income. */
  variablePay: number;
  healthInsurance: number;
  cnpsPercent: number;
  /** The structure split (defaults 50 / 25). */
  basicPercent?: number;
  hraPercent?: number;
}

/**
 * Offer breakup computed by the SAME engine as the payslip (blended PF, PT,
 * full-year TDS with marginal relief), the offer matches month one.
 */
export interface SalaryAnnexure {
  ctcAnnual: number;
  ctcMonthly: number;
  basic: number;
  hra: number;
  lta: number;
  specialAllowance: number;
  grossSalary: number;
  pfEmployee: number;
  pfEmployer: number;
  /** Zero above the ESIC ceiling or with ESIC off. */
  esicEmployee: number;
  esicEmployer: number;
  professionalTax: number;
  healthInsurance: number;
  cnpsEmployer: number;
  variablePayAnnual: number;
  taxableIncome: number;
  surchargeAnnual: number;
  totalTaxAnnual: number;
  tdsPerMonth: number;
  /** After PF both sides, PT, TDS, health insurance and CNPS, the bank figure. */
  netTakeHome: number;
}

export interface Loan {
  id: string;
  employee: { id: string; name: string; employeeCode: string };
  kind: 'loan' | 'advance';
  principal: number;
  interestRatePct: number;
  months: number;
  startMonth: string;
  emi: number;
  status: 'active' | 'closed' | 'recovered_at_exit';
  note: string | null;
  repaidPrincipal: number;
  repaidInterest: number;
  balance: number;
  instalments: number;
  createdAt: string;
}

export interface LoanDetail extends Loan {
  repayments: Array<{
    month: string | null;
    kind: 'emi' | 'fnf' | 'outside';
    amount: number;
    principal: number;
    interest: number;
    at: string;
  }>;
  schedule: Array<{
    month: string;
    amount: number;
    interest: number;
    principal: number;
    balance: number;
  }>;
}

export interface CreateLoanInput {
  employeeId: string;
  kind: Loan['kind'];
  principal: number;
  interestRatePct: number;
  months: number;
  startMonth: string;
  note?: string;
}
