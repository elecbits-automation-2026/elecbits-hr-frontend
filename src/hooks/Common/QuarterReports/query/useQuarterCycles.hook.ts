import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as quarterReportsApi from '@services/api/quarterReports.api.service';

/** Every quarter cycle, newest first, with whether it is closed or running. */
export const useQuarterCycles = () => {
  const q = useQuery({
    queryKey: queryKeys.quarterCycles(),
    queryFn: quarterReportsApi.cycles,
  });
  return { quarterCycles: q.data };
};
