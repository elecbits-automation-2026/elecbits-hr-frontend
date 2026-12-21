import { useQuery } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The roster the caller's grants allow (GET /employees). */
export const useEmployees = () => {
  const q = useQuery({ queryKey: queryKeys.employees(), queryFn: employeesApi.list });
  return { employees: q.data, isLoadingEmployees: q.isLoading, employeesError: q.error };
};
