import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The asker withdraws one of their own requests. */
export const useCancelOpenDoorRequest = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: openDoorApi.cancelRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorRequests() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorMe() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorSlots() });
    },
  });
  return {
    withdrawRequest: m.mutate,
    isWithdrawingRequest: m.isPending,
    withdrawRequestError: m.error,
  };
};
