import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as opsApi from '@services/api/ops.api.service';

/** Ask for a gate pass to take an item out. */
export const useRequestGatePass = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: opsApi.requestGatePass,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myAssets() }),
  });
  return {
    requestGatePass: m.mutate,
    isRequestingGatePass: m.isPending,
    requestGatePassError: m.error,
  };
};
