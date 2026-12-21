import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { DecideRecognitionVars } from '@typeDefs/hooks/Employee/Recognition/useDecideRecognition.hook.type';
import * as recognitionsApi from '@services/api/recognitions.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** HR's final approve or decline on a nomination. */
export const useDecideRecognition = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, decision, reason }: DecideRecognitionVars) =>
      recognitionsApi.decide(id, { decision, ...(reason ? { reason } : {}) }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recognitionsPending() });
      queryClient.invalidateQueries({ queryKey: queryKeys.recognitionsBoard() });
      queryClient.invalidateQueries({ queryKey: queryKeys.recognitionsMine() });
      queryClient.invalidateQueries({ queryKey: queryKeys.recognitionsSent() });
    },
  });
  return { decide: m.mutate, isDeciding: m.isPending, decideError: m.error };
};
