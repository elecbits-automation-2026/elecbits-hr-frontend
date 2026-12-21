import { useQuery } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Everyone who routes to the caller: direct reports and approver-only assignees. */
export const useMyTeam = () => {
  const q = useQuery({ queryKey: queryKeys.myTeam(), queryFn: meApi.team });
  return { team: q.data, isLoadingTeam: q.isLoading, teamError: q.error };
};
