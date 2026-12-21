import { useMutation } from '@tanstack/react-query';

import * as exitsApi from '@services/api/exits.api.service';

/** Payroll removes a recovery line from the F&F. */
export const useRemoveExitRecovery = (
  exitId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) => {
  const m = useMutation({
    mutationFn: (recoveryId: string) => exitsApi.removeRecovery(exitId, recoveryId),
    onSuccess: () => onSuccess?.(),
  });
  return { removeRecovery: m.mutate, removeRecoveryError: m.error };
};
