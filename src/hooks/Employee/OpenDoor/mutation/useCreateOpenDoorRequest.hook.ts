import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CreateOpenDoorRequestInput } from '@typeDefs/services/api/openDoor.api.service.type';
import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * Ask for a session (with a host, or about a concern). `refreshBookings` also refreshes the
 * open-door bookings and slots, as the Requests tab does.
 */
export const useCreateOpenDoorRequest = ({ refreshBookings = false } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: CreateOpenDoorRequestInput) => openDoorApi.createRequest(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorRequests() });
      if (refreshBookings) {
        queryClient.invalidateQueries({ queryKey: queryKeys.openDoorMe() });
        queryClient.invalidateQueries({ queryKey: queryKeys.openDoorSlots() });
      }
    },
  });
  return { createRequest: m.mutate, isCreatingRequest: m.isPending, createRequestError: m.error };
};
