import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Pip } from '@typeDefs/services/api/pip.api.service.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Records a PIP's outcome or withdraws it, then refreshes every PIP list. */
export const usePipAction = ({ onSuccess }: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (fn: () => Promise<Pip>) => fn(),
    onSuccess: () => {
      onSuccess?.();
      void queryClient.invalidateQueries({ queryKey: queryKeys.pips() });
    },
  });
  return { runPipAction: m.mutate, isRunningPipAction: m.isPending, pipActionError: m.error };
};
