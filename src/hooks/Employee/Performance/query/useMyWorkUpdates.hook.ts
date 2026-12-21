import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** Your work updates and update strip for the last 14 days. */
export const useMyWorkUpdates = () => {
  const q = useQuery({
    queryKey: queryKeys.myWorkUpdates(),
    queryFn: () => performanceApi.myUpdates(14),
  });
  return { myWorkUpdates: q.data };
};
