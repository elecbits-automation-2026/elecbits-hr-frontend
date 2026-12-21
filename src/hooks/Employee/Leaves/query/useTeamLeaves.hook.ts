import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';

/** Leave requests from the people who report to me. */
export const useTeamLeaves = () => {
  const q = useQuery({ queryKey: queryKeys.teamLeaves(), queryFn: leavesApi.listTeam });
  return { teamLeaves: q.data, isLoadingTeamLeaves: q.isLoading, teamLeavesError: q.error };
};
