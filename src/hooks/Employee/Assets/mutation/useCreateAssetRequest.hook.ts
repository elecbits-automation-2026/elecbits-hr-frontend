import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as opsApi from '@services/api/ops.api.service';

/** Ask OPS for a new asset, an upgrade, a replacement, a repair or a return. */
export const useCreateAssetRequest = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: opsApi.createRequest,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myAssets() }),
  });
  return {
    createAssetRequest: m.mutate,
    isCreatingAssetRequest: m.isPending,
    createAssetRequestError: m.error,
  };
};
