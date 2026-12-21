import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Asset, AssetInput } from '@typeDefs/services/api/ops.api.service.type';
import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * Add an asset, or edit `asset`'s details. Reloads the register; an edit also reloads the open
 * asset and the incident list.
 */
export const useSaveAsset = (
  asset: Asset | undefined,
  options: { onSuccess?: (saved: Asset) => void } = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: Partial<AssetInput>) =>
      asset ? opsApi.updateAsset(asset.id, input) : opsApi.createAsset(input as AssetInput),
    onSuccess: (saved) => {
      options.onSuccess?.(saved);
      if (asset) queryClient.invalidateQueries({ queryKey: queryKeys.opsAsset(asset.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.opsAssets() });
      if (asset) queryClient.invalidateQueries({ queryKey: queryKeys.opsIncidents() });
    },
  });
  return { saveAsset: m.mutate, isSavingAsset: m.isPending, saveAssetError: m.error };
};
