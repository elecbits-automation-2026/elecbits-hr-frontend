import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** What people have asked OPS for. */
export const useRequestQueue = () => {
  const q = useQuery({ queryKey: queryKeys.opsRequests(), queryFn: opsApi.requestQueue });
  return { requests: q.data, isLoadingRequests: q.isLoading, requestsError: q.error };
};
