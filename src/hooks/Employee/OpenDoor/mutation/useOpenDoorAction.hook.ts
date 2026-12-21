import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { OpenDoorActionVars } from '@typeDefs/hooks/Employee/OpenDoor/useOpenDoorAction.hook.type';
import { toast } from '@utils/toast';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * The small open-door actions (cancel a booking or slot, change a slot's kind, mark met or
 * no-show): run `fn`, refresh slots and bookings, toast `done`.
 */
export const useOpenDoorAction = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ fn }: OpenDoorActionVars) => fn(),
    // The error shows inline at the top of the page.
    meta: { silentError: true },
    onSuccess: (_out, { done }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorSlots() });
      queryClient.invalidateQueries({ queryKey: queryKeys.openDoorMe() });
      toast.success(done);
    },
  });
  return { runAction: m.mutate, isRunningAction: m.isPending, actionError: m.error };
};
