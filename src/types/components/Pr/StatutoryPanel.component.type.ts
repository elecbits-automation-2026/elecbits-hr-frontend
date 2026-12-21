import type { PayrollRun } from '@typeDefs/services/api/payroll.api.service.type';

export interface MonthTotals {
  run: PayrollRun;
  people: number;
  pfEmployee: number;
  pfEmployer: number;
  esicEmployee: number;
  esicEmployer: number;
  pt: number;
  tds: number;
}
