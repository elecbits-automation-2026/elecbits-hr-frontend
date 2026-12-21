import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: employeesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employeeNextCode() });
    },
  });
  return {
    createEmployee: m.mutate,
    isCreatingEmployee: m.isPending,
    createEmployeeError: m.error,
  };
};
