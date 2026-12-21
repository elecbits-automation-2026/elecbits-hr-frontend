import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** My team's work updates over the last 7 days. */
export const useTeamWorkUpdates = () => {
  const q = useQuery({
    queryKey: queryKeys.teamWorkUpdates(),
    queryFn: () => performanceApi.teamUpdates(7),
  });
  return { teamWorkUpdates: q.data };
};
