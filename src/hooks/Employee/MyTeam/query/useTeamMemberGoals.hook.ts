import { useQuery } from '@tanstack/react-query';

import * as performanceApi from '@services/api/performance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** This quarter's goals for one report. */
export const useTeamMemberGoals = (employeeId: string) => {
  const q = useQuery({
    queryKey: queryKeys.teamMemberGoals(employeeId),
    queryFn: () => performanceApi.teamMemberGoals(employeeId),
  });
  return { goals: q.data, isLoadingGoals: q.isLoading, goalsError: q.error };
};
