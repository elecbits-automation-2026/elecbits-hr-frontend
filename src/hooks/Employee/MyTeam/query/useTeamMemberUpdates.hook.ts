import { useQuery } from '@tanstack/react-query';

import * as performanceApi from '@services/api/performance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One report's work updates from the last 14 days. */
export const useTeamMemberUpdates = (employeeId: string) => {
  const q = useQuery({
    queryKey: queryKeys.teamMemberUpdates(employeeId),
    queryFn: () => performanceApi.teamMemberUpdates(employeeId, 14),
  });
  return { updates: q.data };
};
