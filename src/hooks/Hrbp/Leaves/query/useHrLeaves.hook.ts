import { useQuery } from '@tanstack/react-query';

import type { LeaveStatus } from '@typeDefs/services/api/leaves.api.service.type';
import * as leavesApi from '@services/api/leaves.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The org-wide leave queue, '' for every status. */
export const useHrLeaves = (status: LeaveStatus | '') => {
  const q = useQuery({
    queryKey: queryKeys.hrLeaves(status),
    queryFn: () => leavesApi.listQueue(status || undefined),
  });
  return { leaves: q.data, isLoadingLeaves: q.isLoading, leavesError: q.error };
};
