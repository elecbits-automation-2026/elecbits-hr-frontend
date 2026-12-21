import { useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as opsApi from '@services/api/ops.api.service';

/** What I hold, my gate passes, my requests to OPS and stock issued to me. */
export const useMyAssets = () => {
  const queryClient = useQueryClient();
  const q = useQuery({ queryKey: queryKeys.myAssets(), queryFn: opsApi.mine });
  return {
    myAssets: q.data,
    isLoadingMyAssets: q.isLoading,
    myAssetsError: q.error,
    refreshMyAssets: () => queryClient.invalidateQueries({ queryKey: queryKeys.myAssets() }),
  };
};
