import type {
  ClaimInfo,
  CreateEmployeeInput,
  Employee,
  EmployeeSalary,
  EmployeeWithClaim,
  ImportEmployeeRow,
  ImportEmployeesResult,
  IncompleteRecord,
  InviteEmployeeInput,
  UpdateEmployeeInput,
  UpdateEmployeeSalaryInput,
} from '@typeDefs/services/api/employees.api.service.type';
import { EMPLOYEES_ENDPOINTS } from '@constants/Common/api/employees.api.constants';
import { api } from '@utils/axiosInstance';
/** People records (§2). Create/update are HRBP surfaces; invite is Admin's. */

export const list = async (): Promise<Employee[]> =>
  (await api.get<Employee[]>(EMPLOYEES_ENDPOINTS.employees)).data;

/**
 * Bulk import: dryRun checks every row; a real run imports all or nothing.
 * A refused real run answers 422 with the same report, so it resolves too.
 */
export const importEmployees = async (input: {
  dryRun: boolean;
  rows: ImportEmployeeRow[];
}): Promise<ImportEmployeesResult> =>
  (
    await api.post<ImportEmployeesResult>(EMPLOYEES_ENDPOINTS.import, input, {
      validateStatus: (s) => s === 200 || s === 422,
    })
  ).data;

/** Live records missing intake details or a working manager (hrbp.people read). */
export const incomplete = async (): Promise<IncompleteRecord[]> =>
  (await api.get<IncompleteRecord[]>(EMPLOYEES_ENDPOINTS.incomplete)).data;

/** The next free code, to pre-fill Add employee (hrbp.people create). */
export const nextCode = async (): Promise<{ employeeCode: string }> =>
  (await api.get<{ employeeCode: string }>(EMPLOYEES_ENDPOINTS.nextCode)).data;

export const create = async (input: CreateEmployeeInput): Promise<EmployeeWithClaim> =>
  (await api.post<EmployeeWithClaim>(EMPLOYEES_ENDPOINTS.employees, input)).data;

export const invite = async (input: InviteEmployeeInput): Promise<EmployeeWithClaim> =>
  (await api.post<EmployeeWithClaim>(EMPLOYEES_ENDPOINTS.invite, input)).data;

export const update = async (id: string, input: UpdateEmployeeInput): Promise<Employee> =>
  (await api.patch<Employee>(EMPLOYEES_ENDPOINTS.byId(id), input)).data;

/** Reissue the single-use claim link for a not-yet-claimed record. */
export const issueClaimLink = async (id: string): Promise<ClaimInfo> =>
  (await api.post<ClaimInfo>(EMPLOYEES_ENDPOINTS.claimLink(id))).data;

/** Compensation door, pr.payroll.compensation, never hrbp.people. */
export const getSalary = async (id: string): Promise<EmployeeSalary> =>
  (await api.get<EmployeeSalary>(EMPLOYEES_ENDPOINTS.salary(id))).data;

export const updateSalary = async (
  id: string,
  input: UpdateEmployeeSalaryInput,
): Promise<EmployeeSalary> =>
  (await api.put<EmployeeSalary>(EMPLOYEES_ENDPOINTS.salary(id), input)).data;
