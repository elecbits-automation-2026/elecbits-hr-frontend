import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { DecideLeaveInput } from '@typeDefs/services/api/leaves.api.service.type';
import * as leavesApi from '@services/api/leaves.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** HR's half of the dual leave approval. */
export const useDecideLeave = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, input }: { id: string; input: DecideLeaveInput }) =>
      leavesApi.decide(id, input),
    // onSettled + every surface a leave decision touches (review finding M11).
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.hrLeaves() });
      queryClient.invalidateQueries({ queryKey: queryKeys.teamLeaves() });
      queryClient.invalidateQueries({ queryKey: queryKeys.leaveBalances() });
      queryClient.invalidateQueries({ queryKey: queryKeys.teamAttendance() });
      queryClient.invalidateQueries({ queryKey: queryKeys.orgAttendance() });
    },
  });
  return { decideLeave: m.mutate, isDecidingLeave: m.isPending, decideLeaveError: m.error };
};
