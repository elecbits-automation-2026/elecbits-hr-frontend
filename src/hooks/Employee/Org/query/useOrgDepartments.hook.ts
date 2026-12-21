import { useQuery } from '@tanstack/react-query';

import * as departmentsApi from '@services/api/departments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The departments, for the directory's filter (only for people who may see them). */
export const useOrgDepartments = (enabled: boolean) => {
  const q = useQuery({ queryKey: queryKeys.departments(), queryFn: departmentsApi.list, enabled });
  return { departments: q.data };
};
