import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { CreatePipInput } from '@typeDefs/services/api/pip.api.service.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as pipApi from '@services/api/pip.api.service';

/** The RM opens a PIP, then every PIP list refreshes. */
export const useCreatePip = ({ onSuccess }: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: CreatePipInput) => pipApi.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.pips() });
      onSuccess?.();
    },
  });
  return { createPip: m.mutate, isCreatingPip: m.isPending, createPipError: m.error };
};
