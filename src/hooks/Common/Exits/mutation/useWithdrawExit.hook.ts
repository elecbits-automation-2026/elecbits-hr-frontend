import { useMutation } from '@tanstack/react-query';

import * as exitsApi from '@services/api/exits.api.service';

/** The leaver withdraws their resignation. */
export const useWithdrawExit = (exitId: string, { onSuccess }: { onSuccess?: () => void } = {}) => {
  const m = useMutation({
    mutationFn: () => exitsApi.withdraw(exitId),
    onSuccess: () => onSuccess?.(),
  });
  return { withdrawExit: m.mutate, isWithdrawingExit: m.isPending, withdrawExitError: m.error };
};
