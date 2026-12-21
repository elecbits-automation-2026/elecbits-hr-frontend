import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** One report's goals for the open quarter. */
export const useTeamMemberGoals = (employeeId: string | undefined, enabled = true) => {
  const q = useQuery({
    queryKey: queryKeys.teamMemberGoals(employeeId),
    queryFn: () => performanceApi.teamMemberGoals(employeeId!),
    enabled,
  });
  return {
    memberGoals: q.data,
    isLoadingMemberGoals: q.isLoading,
    memberGoalsError: q.error,
  };
};
