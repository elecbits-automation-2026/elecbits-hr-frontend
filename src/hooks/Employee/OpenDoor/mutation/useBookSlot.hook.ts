import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Book a seat on one slot; the mutation takes the optional private topic. */
export const useBookSlot = (slotId: string, ownerName: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (topic: string | undefined) => openDoorApi.book(slotId, topic),
    meta: { successMessage: `Booked with ${ownerName}`, silentError: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorSlots() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorMe() });
    },
  });
  return { bookSlot: m.mutate, isBookingSlot: m.isPending, bookSlotError: m.error };
};
