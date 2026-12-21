import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { OfferOpenDoorRequestInput } from '@typeDefs/hooks/Employee/OpenDoor/useOfferOpenDoorRequest.hook.type';
import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The host offers a time for one request; it lands as a booked slot. */
export const useOfferOpenDoorRequest = (requestId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: OfferOpenDoorRequestInput) => openDoorApi.offerRequest(requestId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorRequests() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorMe() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorSlots() });
    },
  });
  return { offerTime: m.mutate, isOfferingTime: m.isPending, offerTimeError: m.error };
};
