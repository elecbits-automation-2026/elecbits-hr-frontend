import { useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as exitsApi from '@services/api/exits.api.service';

/** My exit page (resign form defaults, the live exit, interview reasons). */
export const useMyExit = () => {
  const queryClient = useQueryClient();
  const q = useQuery({ queryKey: queryKeys.myExit(), queryFn: exitsApi.mine });
  /** Re-read my exit and `/me` after anything on the exit changes. */
  const refreshMyExit = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.myExit() });
    queryClient.invalidateQueries({ queryKey: queryKeys.me() });
  };
  return { myExit: q.data, isLoadingMyExit: q.isLoading, myExitError: q.error, refreshMyExit };
};
