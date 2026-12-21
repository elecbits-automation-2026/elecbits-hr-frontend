import { useQuery } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's own salary and bank details; fetched only when asked for. */
export const useMySalary = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.me('salary'),
    queryFn: meApi.getSalary,
    enabled,
  });
  return { salary: q.data, isLoadingSalary: q.isLoading, salaryError: q.error };
};
