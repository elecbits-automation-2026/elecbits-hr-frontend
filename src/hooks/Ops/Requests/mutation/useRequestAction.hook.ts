import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import type { RequestActionVars } from '@typeDefs/hooks/Ops/Requests/useRequestAction.hook.type';

/** Pick up, decline or fulfil one request; reloads the queue and the register. */
export const useRequestAction = (requestId: string, options: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: async ({ what, note, fulfil }: RequestActionVars) => {
      if (what === 'pick') return opsApi.handleRequest(requestId, { status: 'in_progress' });
      if (what === 'decline') return opsApi.handleRequest(requestId, { status: 'declined', note });
      return opsApi.fulfilRequest(requestId, fulfil);
    },
    onSuccess: () => {
      options.onSuccess?.();
      queryClient.invalidateQueries({ queryKey: queryKeys.opsRequests() });
      queryClient.invalidateQueries({ queryKey: queryKeys.opsAssets() });
    },
  });
  return {
    actOnRequest: m.mutate,
    isActingOnRequest: m.isPending,
    requestActionError: m.error,
  };
};
