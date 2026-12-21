import { useQuery } from '@tanstack/react-query';

import * as departmentsApi from '@services/api/departments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every unit (departments and teams). `enabled` defaults to true. */
export const useDepartments = (enabled = true) => {
  const q = useQuery({ queryKey: queryKeys.departments(), queryFn: departmentsApi.list, enabled });
  return { departments: q.data, isLoadingDepartments: q.isLoading, departmentsError: q.error };
};
