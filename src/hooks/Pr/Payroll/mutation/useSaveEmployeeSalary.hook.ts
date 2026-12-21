import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import type {
  RunMutationOptions,
  SaveEmployeeSalaryVars,
} from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Saves a person's compensation record (CTC, recurring entries, bank details). */
export const useSaveEmployeeSalary = ({ onSuccess }: RunMutationOptions<unknown> = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ employeeId, input }: SaveEmployeeSalaryVars) =>
      employeesApi.updateSalary(employeeId, input),
    onSuccess: (result, { employeeId }) => {
      onSuccess?.(result);
      queryClient.invalidateQueries({ queryKey: queryKeys.employeeSalary(employeeId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.payrollTds() });
    },
  });
  return {
    saveSalary: m.mutate,
    isSavingSalary: m.isPending,
    saveSalaryError: m.error,
  };
};
