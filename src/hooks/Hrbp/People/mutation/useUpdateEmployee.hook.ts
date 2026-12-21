import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { UpdateEmployeeInput } from '@typeDefs/services/api/employees.api.service.type';
import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Changes fields on one record; the roster and the incomplete strip refresh. */
export const useUpdateEmployee = (employeeId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: UpdateEmployeeInput) => employeesApi.update(employeeId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employeesIncomplete() });
    },
  });
  return {
    updateEmployee: m.mutate,
    isUpdatingEmployee: m.isPending,
    updateEmployeeError: m.error,
  };
};
