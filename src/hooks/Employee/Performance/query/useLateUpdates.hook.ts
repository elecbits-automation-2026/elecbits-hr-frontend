import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** RM: late entries for missed days waiting for a decision. */
export const useLateUpdates = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.lateUpdates(),
    queryFn: performanceApi.lateQueue,
    enabled,
  });
  return { lateUpdates: q.data };
};
