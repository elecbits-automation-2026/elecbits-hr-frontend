import type { UpdateEmployeeSalaryInput } from '@typeDefs/services/api/employees.api.service.type';
import type {
  GenerateRunResult,
  UpdatePayslipInput,
  UpdateTdsInput,
} from '@typeDefs/services/api/payroll.api.service.type';

/** UI reactions a payroll-run mutation's caller adds after the cache work. */
export interface RunMutationOptions<TResult = unknown> {
  onSuccess?: (result: TResult) => void;
  onSettled?: () => void;
}

export type GenerateRunOptions = RunMutationOptions<GenerateRunResult>;

export interface UpdatePayslipVars {
  runId: string;
  payslipId: string;
  input: UpdatePayslipInput;
}

export interface UpdateTdsVars {
  employeeId: string;
  input: UpdateTdsInput;
}

export interface SaveEmployeeSalaryVars {
  employeeId: string;
  input: UpdateEmployeeSalaryInput;
}

export interface UpdateLoanVars {
  interestRatePct: number;
  monthsLeft?: number;
}
