import { useQuery } from '@tanstack/react-query';

import * as organizationsApi from '@services/api/organizations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One colleague's directory details, with their manager and direct reports. */
export const useOrgEmployee = (organizationId: string, employeeId: string, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.orgEmployee(organizationId, employeeId),
    queryFn: () => organizationsApi.getEmployee(organizationId, employeeId),
    enabled,
  });
  return { employee: q.data, isLoadingEmployee: q.isLoading, employeeError: q.error };
};
