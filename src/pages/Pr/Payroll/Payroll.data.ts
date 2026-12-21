import type { PayrollRunStatus, Payslip } from '@typeDefs/services/api/payroll.api.service.type';

export const currentMonth = () => new Date().toLocaleDateString('en-CA').slice(0, 7);
/** True once the month's last day has started (server checks the same). */
export const monthIsOver = (month: string) => {
  const [y, m] = month.split('-').map(Number) as [number, number];
  const last = new Date(y, m, 0).getDate();
  return new Date().toLocaleDateString('en-CA') >= `${month}-${String(last).padStart(2, '0')}`;
};

export const STATUS_STYLES: Record<PayrollRunStatus, string> = {
  draft: 'bg-amber-50 text-amber-700',
  finalized: 'bg-blue-50 text-blue-700',
  paid: 'bg-green-50 text-green-700',
};

export const money = (n: number) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

/**
 * The money columns of the payslip table, in column order. null = a column
 * that isn't money (work days, auto EL, LOP days) and stays blank in the totals.
 */
export const TOTAL_COLUMNS: Array<keyof Payslip | null> = [
  'monthlyGross',
  null,
  null,
  null,
  'lopAmount',
  'pf',
  'pfEmployer',
  'esicEmployee',
  'esicEmployer',
  'professionalTax',
  'tds',
  'otherDeduction',
  'healthInsurance',
  'cnpsEmployer',
  'reimbursement',
  'performanceBonus',
  'recognitionBonus',
  'otherBonus',
  'leaveEncashment',
  'advance',
  'correction',
  'netPay',
  'finalPay',
];
