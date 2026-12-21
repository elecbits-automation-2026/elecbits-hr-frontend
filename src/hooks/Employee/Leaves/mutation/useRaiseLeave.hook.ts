import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';
import type { RaiseLeaveVars } from '@typeDefs/hooks/Employee/Leaves/useRaiseLeave.hook.type';
import { apiErrorMessage } from '@utils/apiError';

/**
 * Raise a leave, then attach the medical certificate to a sick leave when one was picked. A
 * missing or failed certificate rejects with a plain message (the leave itself was sent).
 */
export const useRaiseLeave = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: async ({ input, certificate }: RaiseLeaveVars) => {
      const leave = await leavesApi.create(input);
      if (input.type === 'sick' && certificate) {
        try {
          await leavesApi.uploadCertificate(leave.id, certificate);
        } catch (err) {
          throw new Error(
            `The leave was sent but the certificate didn't upload (${apiErrorMessage(err)}). Attach it from Leave, it can't be approved without one.`,
          );
        }
      } else if (leave.certificateNeeded) {
        throw new Error(
          'The leave was sent, but it needs a medical certificate before it can be approved, attach it from Leave.',
        );
      }
      return leave;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myLeaves() });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myLeaves() });
      queryClient.invalidateQueries({ queryKey: queryKeys.leaveBalances() });
    },
  });
  return { raiseLeave: m.mutate, isRaisingLeave: m.isPending, raiseLeaveError: m.error };
};
