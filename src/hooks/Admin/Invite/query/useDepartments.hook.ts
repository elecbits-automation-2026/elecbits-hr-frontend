import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as departmentsApi from '@services/api/departments.api.service';

/** Every department and unit, for the invite form's picker. */
export const useDepartments = () => {
  const q = useQuery({ queryKey: queryKeys.departments(), queryFn: departmentsApi.list });
  return { departments: q.data };
};
