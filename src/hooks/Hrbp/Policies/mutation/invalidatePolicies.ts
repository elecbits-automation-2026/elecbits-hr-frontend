import type { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every surface a policy change shows on: HR's list, the tracker and each person's own list. */
export const invalidatePolicies = (queryClient: QueryClient) => {
  queryClient.invalidateQueries({ queryKey: queryKeys.hrPolicies() });
  queryClient.invalidateQueries({ queryKey: queryKeys.hrPolicyTracker() });
  queryClient.invalidateQueries({ queryKey: queryKeys.myPolicies() });
};
