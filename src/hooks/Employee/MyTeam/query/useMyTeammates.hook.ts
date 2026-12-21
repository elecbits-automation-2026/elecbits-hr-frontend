import { useQuery } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's reporting manager and the others who report to them (view only). */
export const useMyTeammates = () => {
  const q = useQuery({ queryKey: queryKeys.myTeammates(), queryFn: meApi.myTeam });
  return { teammates: q.data, isLoadingTeammates: q.isLoading, teammatesError: q.error };
};
