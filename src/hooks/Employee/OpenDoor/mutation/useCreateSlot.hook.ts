import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CreateSlotInput } from '@typeDefs/hooks/Employee/OpenDoor/useCreateSlot.hook.type';
import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** A publisher offers a new open-door slot. */
export const useCreateSlot = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: CreateSlotInput) => openDoorApi.createSlot(input),
    meta: { successMessage: 'Slot published', silentError: true },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorSlots() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorMe() });
    },
  });
  return { createSlot: m.mutate, isCreatingSlot: m.isPending, createSlotError: m.error };
};
