import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';

/** Cancel a live leave or revoke an approved one before it starts. */
export const useCancelLeave = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: leavesApi.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myLeaves() });
      queryClient.invalidateQueries({ queryKey: queryKeys.leaveBalances() });
    },
  });
  return { cancelLeave: m.mutate, isCancellingLeave: m.isPending, cancelLeaveError: m.error };
};
