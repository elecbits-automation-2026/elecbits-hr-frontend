import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';
import type { DecideLeaveInput } from '@typeDefs/services/api/leaves.api.service.type';

/** Approve or decline a team member's remote-work request (the RM's slot). */
export const useDecideWfh = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, input }: { id: string; input: DecideLeaveInput }) =>
      attendanceApi.decideWfh(id, input),
    // A decision made HERE must also refresh the HR queue (and vice versa),
    // a dual-role approver sees both surfaces (review finding M11).
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teamWfh() });
      queryClient.invalidateQueries({ queryKey: queryKeys.wfhQueue() });
      queryClient.invalidateQueries({ queryKey: queryKeys.teamAttendance() });
      queryClient.invalidateQueries({ queryKey: queryKeys.orgAttendance() });
    },
  });
  return { decideWfh: m.mutate, isDecidingWfh: m.isPending, decideWfhError: m.error };
};
