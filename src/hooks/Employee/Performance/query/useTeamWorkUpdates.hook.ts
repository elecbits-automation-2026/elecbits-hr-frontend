import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** The RM's update sheet for the last 7 days. */
export const useTeamWorkUpdates = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.teamWorkUpdates(),
    queryFn: () => performanceApi.teamUpdates(7),
    enabled,
  });
  return { teamWorkUpdates: q.data };
};
