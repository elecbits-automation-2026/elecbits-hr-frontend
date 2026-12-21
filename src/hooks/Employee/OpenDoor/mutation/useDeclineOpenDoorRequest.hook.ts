import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The host declines one request with a reason the asker sees. */
export const useDeclineOpenDoorRequest = (requestId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (reason: string) => openDoorApi.declineRequest(requestId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorRequests() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorMe() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorSlots() });
    },
  });
  return {
    declineRequest: m.mutate,
    isDecliningRequest: m.isPending,
    declineRequestError: m.error,
  };
};
