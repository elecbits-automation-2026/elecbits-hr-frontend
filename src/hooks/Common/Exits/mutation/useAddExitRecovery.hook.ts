import { useMutation } from '@tanstack/react-query';

import * as exitsApi from '@services/api/exits.api.service';

/** Payroll adds a recovery line to the F&F. */
export const useAddExitRecovery = (
  exitId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) => {
  const m = useMutation({
    mutationFn: (input: { label: string; amount: number; note?: string }) =>
      exitsApi.addRecovery(exitId, input),
    onSuccess: () => onSuccess?.(),
  });
  return { addRecovery: m.mutate, isAddingRecovery: m.isPending, addRecoveryError: m.error };
};
