import { useQuery } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Assets assigned to the caller; fetched only when asked for. */
export const useMyAssets = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.me('assets'),
    queryFn: meApi.listAssets,
    enabled,
  });
  return { assets: q.data, isLoadingAssets: q.isLoading, assetsError: q.error };
};
