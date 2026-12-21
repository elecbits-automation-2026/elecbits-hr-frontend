import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as employeesApi from '@services/api/employees.api.service';

/** Every employee record (the Admin pickers filter it). */
export const useEmployees = () => {
  const q = useQuery({ queryKey: queryKeys.employees(), queryFn: employeesApi.list });
  return { employees: q.data };
};
