import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { invalidateUnits } from '@hooks/Hrbp/Departments/mutation/invalidateUnits';

/** Gives one person a home unit (moves their department-wide access and approvals). */
export const usePlaceInDepartment = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ employeeId, departmentId }: { employeeId: string; departmentId: string }) =>
      employeesApi.update(employeeId, { departmentId }),
    onSuccess: () => invalidateUnits(queryClient),
  });
  return { placeInDepartment: m.mutate, isPlacing: m.isPending, placeError: m.error };
};
