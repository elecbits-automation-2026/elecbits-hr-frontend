import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as quarterReportsApi from '@services/api/quarterReports.api.service';

/**
 * A closed quarter's team overview and reports. `scope='rm'` asks only for the people the
 * viewer manages. Runs only when `enabled` (a closed quarter is picked).
 */
export const useQuarterView = (name: string | null, scope: 'rm' | 'hr', enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.quarterView(name, scope),
    queryFn: () => quarterReportsApi.view(name!, scope === 'rm' ? { as: 'rm' } : undefined),
    enabled,
  });
  return { quarterView: q.data, quarterViewError: q.error };
};
