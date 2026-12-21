import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CreateRecognitionInput } from '@typeDefs/services/api/recognitions.api.service.type';
import * as recognitionsApi from '@services/api/recognitions.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Send a nomination to HR. */
export const useNominate = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: CreateRecognitionInput) => recognitionsApi.nominate(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recognitionsSent() });
      queryClient.invalidateQueries({ queryKey: queryKeys.recognitionsPending() });
    },
  });
  return { nominate: m.mutate, isNominating: m.isPending, nominateError: m.error };
};
