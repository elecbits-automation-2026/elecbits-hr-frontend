import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Approve, decline or mark back one gate pass; reloads the passes and the register. */
export const useGatePassAction = (passId: string, options: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ what, reason }: { what: 'approve' | 'decline' | 'back'; reason: string }) =>
      what === 'approve'
        ? opsApi.approvePass(passId)
        : what === 'decline'
          ? opsApi.declinePass(passId, reason)
          : opsApi.markPassBack(passId),
    onSuccess: () => {
      options.onSuccess?.();
      queryClient.invalidateQueries({ queryKey: queryKeys.opsPasses() });
      queryClient.invalidateQueries({ queryKey: queryKeys.opsAssets() });
    },
  });
  return {
    actOnGatePass: m.mutate,
    isActingOnGatePass: m.isPending,
    gatePassActionError: m.error,
  };
};
