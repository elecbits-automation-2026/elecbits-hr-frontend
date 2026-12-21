import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** The RM's goal sheet: one row per report. */
export const useTeamGoals = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.teamGoals(),
    queryFn: performanceApi.teamGoals,
    enabled,
  });
  return { teamGoals: q.data };
};
