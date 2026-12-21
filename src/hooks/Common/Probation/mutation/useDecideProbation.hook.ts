import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as probationApi from '@services/api/probation.api.service';

/** HR confirms or ends a probation (ending starts the exit), then the reviews refresh. */
export const useDecideProbation = (
  reviewId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({
      decision,
      note,
      mode,
      lastWorkingDay,
    }: {
      decision: 'confirm' | 'end';
      note: string;
      mode: 'serve' | 'pay_in_lieu';
      lastWorkingDay: string;
    }) =>
      probationApi.decide(reviewId, {
        decision,
        note,
        ...(decision === 'end' ? { mode, lastWorkingDay } : {}),
      }),
    onSuccess: () => {
      onSuccess?.();
      void queryClient.invalidateQueries({ queryKey: queryKeys.probation() });
    },
  });
  return {
    decideProbation: m.mutate,
    isDecidingProbation: m.isPending,
    decideProbationError: m.error,
  };
};
