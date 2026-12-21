import { useQuery } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's exit on record (or null); fetched only when asked for. */
export const useMyExit = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.me('exit'),
    queryFn: meApi.getExit,
    enabled,
  });
  return { exitRecord: q.data, isLoadingExitRecord: q.isLoading, exitRecordError: q.error };
};
