import { useQuery } from '@tanstack/react-query';

import * as leavesApi from '@services/api/leaves.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Leave requests from the caller's team. */
export const useTeamLeaves = (enabled?: boolean) => {
  const q = useQuery({ queryKey: queryKeys.teamLeaves(), queryFn: leavesApi.listTeam, enabled });
  return { teamLeaves: q.data };
};
