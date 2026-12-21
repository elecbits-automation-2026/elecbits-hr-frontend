import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** Goals of the people who report to me. Same key as the performance page: the cache is shared. */
export const useTeamGoals = (enabled = true) => {
  const q = useQuery({
    queryKey: queryKeys.teamGoals(),
    queryFn: performanceApi.teamGoals,
    enabled,
  });
  return { teamGoals: q.data, isLoadingTeamGoals: q.isLoading, teamGoalsError: q.error };
};
