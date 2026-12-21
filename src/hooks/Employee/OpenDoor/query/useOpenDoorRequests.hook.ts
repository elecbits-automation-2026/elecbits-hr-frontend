import { useQuery } from '@tanstack/react-query';

import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Session requests: the caller's own and the ones asked of them. */
export const useOpenDoorRequests = () => {
  const q = useQuery({ queryKey: queryKeys.openDoorRequests(), queryFn: openDoorApi.requests });
  return { requests: q.data, isLoadingRequests: q.isLoading, requestsError: q.error };
};
