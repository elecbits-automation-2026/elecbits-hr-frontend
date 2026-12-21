import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';
import type { DecideLeaveInput } from '@typeDefs/services/api/leaves.api.service.type';

/** The RM's approve or decline on a team member's leave. */
export const useDecideLeave = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, input }: { id: string; input: DecideLeaveInput }) =>
      leavesApi.decide(id, input),
    // onSettled + every surface a leave decision touches: the HR queue (a
    // dual-role approver sees both), balances, and the attendance calendars
    // where an approved leave becomes an inert day (review finding M11).
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teamLeaves() });
      queryClient.invalidateQueries({ queryKey: queryKeys.hrLeaves() });
      queryClient.invalidateQueries({ queryKey: queryKeys.leaveBalances() });
      queryClient.invalidateQueries({ queryKey: queryKeys.teamAttendance() });
      queryClient.invalidateQueries({ queryKey: queryKeys.orgAttendance() });
    },
  });
  return { decideLeave: m.mutate, isDecidingLeave: m.isPending, decideLeaveError: m.error };
};
