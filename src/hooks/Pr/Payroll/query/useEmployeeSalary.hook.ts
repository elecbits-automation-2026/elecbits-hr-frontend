import { useQuery } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One person's salary record; off until someone is picked. */
export const useEmployeeSalary = (employeeId: string | null) => {
  const q = useQuery({
    queryKey: queryKeys.employeeSalary(employeeId),
    queryFn: () => employeesApi.getSalary(employeeId!),
    enabled: employeeId !== null,
  });
  return { salary: q.data, isLoadingSalary: q.isLoading, salaryError: q.error };
};
