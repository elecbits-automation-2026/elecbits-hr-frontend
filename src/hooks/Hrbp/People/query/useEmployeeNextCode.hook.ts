import { useQuery } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The suggested next employee code, always fetched fresh. */
export const useEmployeeNextCode = () => {
  const q = useQuery({
    queryKey: queryKeys.employeeNextCode(),
    queryFn: employeesApi.nextCode,
    staleTime: 0,
  });
  return { suggestedCode: q.data };
};
