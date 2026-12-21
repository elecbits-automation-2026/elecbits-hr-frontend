import { useQuery } from '@tanstack/react-query';

import * as policiesApi from '@services/api/policies.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every policy, retired ones included, for the Manage tab. */
export const useManagedPolicies = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.hrPolicies(),
    queryFn: policiesApi.manage,
    enabled,
  });
  return { policies: q.data, isLoadingPolicies: q.isLoading, policiesError: q.error };
};
