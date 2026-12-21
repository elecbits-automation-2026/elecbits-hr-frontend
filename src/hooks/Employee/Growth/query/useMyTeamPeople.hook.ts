import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as meApi from '@services/api/me.api.service';

/** The people who report to me, for the assign-a-training picker. */
export const useMyTeamPeople = (enabled: boolean) => {
  const q = useQuery({ queryKey: queryKeys.myTeam(), queryFn: meApi.team, enabled });
  return { teamPeople: q.data };
};
