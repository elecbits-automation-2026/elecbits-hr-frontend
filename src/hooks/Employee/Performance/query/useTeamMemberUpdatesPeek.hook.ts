import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** One report's work updates over the past 30 days, for the last-five peek. */
export const useTeamMemberUpdatesPeek = (employeeId: string | undefined) => {
  const q = useQuery({
    queryKey: queryKeys.teamMemberUpdatesPeek(employeeId),
    queryFn: () => performanceApi.teamMemberUpdates(employeeId!, 30),
    enabled: employeeId !== undefined,
  });
  return {
    peekUpdates: q.data,
    isLoadingPeekUpdates: q.isLoading,
    peekUpdatesError: q.error,
  };
};
