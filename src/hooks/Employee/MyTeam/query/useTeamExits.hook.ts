import { useQuery, useQueryClient } from '@tanstack/react-query';

import * as exitsApi from '@services/api/exits.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** People on the caller's team who are leaving, plus a way to reload them after a change. */
export const useTeamExits = () => {
  const queryClient = useQueryClient();
  const q = useQuery({ queryKey: queryKeys.teamExits(), queryFn: exitsApi.team });
  return {
    teamExits: q.data,
    invalidateTeamExits: () => queryClient.invalidateQueries({ queryKey: queryKeys.teamExits() }),
  };
};
