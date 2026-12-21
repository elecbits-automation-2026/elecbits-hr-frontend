import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';

/** One person's roles and extra permissions; off until a person is picked. */
export const useEmployeeAccess = (employeeId: string) => {
  const q = useQuery({
    queryKey: queryKeys.employeeAccess(employeeId),
    queryFn: () => accessApi.employeeAccess(employeeId),
    enabled: !!employeeId,
  });
  return { employeeAccess: q.data, employeeAccessError: q.error };
};
