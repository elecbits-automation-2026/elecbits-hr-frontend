import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The whole asset register. */
export const useAssets = () => {
  const q = useQuery({ queryKey: queryKeys.opsAssets(), queryFn: () => opsApi.listAssets() });
  return { assets: q.data, isLoadingAssets: q.isLoading, assetsError: q.error };
};
