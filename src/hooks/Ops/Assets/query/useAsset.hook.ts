import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One asset with its incidents, passes and history. */
export const useAsset = (assetId: string) => {
  const q = useQuery({
    queryKey: queryKeys.opsAsset(assetId),
    queryFn: () => opsApi.getAsset(assetId),
  });
  return { asset: q.data, isLoadingAsset: q.isLoading, assetError: q.error };
};
