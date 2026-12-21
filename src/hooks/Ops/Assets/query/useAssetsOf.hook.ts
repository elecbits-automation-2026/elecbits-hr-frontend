import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** What one person holds; only fetched when `enabled`. */
export const useAssetsOf = (employeeId: string, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.opsAssetsOf(employeeId),
    queryFn: () => opsApi.listAssets(employeeId),
    enabled,
  });
  return { heldAssets: q.data };
};
