import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';

/** The server's working-day count for a date range (the same rule raising uses). */
export const useLeaveDayCount = (startDate: string, endDate: string, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.leaveDayCount(startDate, endDate),
    queryFn: () => leavesApi.dayCount(startDate, endDate),
    enabled,
    staleTime: 5 * 60_000,
  });
  return { dayCount: q.data };
};
