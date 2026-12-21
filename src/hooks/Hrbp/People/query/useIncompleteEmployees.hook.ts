import { useQuery } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Live records missing a joining date, department, designation or a working manager. */
export const useIncompleteEmployees = () => {
  const q = useQuery({
    queryKey: queryKeys.employeesIncomplete(),
    queryFn: employeesApi.incomplete,
  });
  return { incompleteRecords: q.data };
};
