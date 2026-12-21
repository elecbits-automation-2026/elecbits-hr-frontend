import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as openDoorApi from '@services/api/openDoor.api.service';

/** Open-door session requests (incoming and mine). */
export const useOpenDoorRequests = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.openDoorRequests(),
    queryFn: openDoorApi.requests,
    enabled,
  });
  return { openDoorRequests: q.data };
};
