import { useQuery } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The whole roster (HR), for opening anyone's sheet. */
export const useEmployees = (enabled: boolean) => {
  const q = useQuery({ queryKey: queryKeys.employees(), queryFn: employeesApi.list, enabled });
  return { employees: q.data };
};
