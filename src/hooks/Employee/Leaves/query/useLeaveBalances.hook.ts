import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';

/** My leave balances. `enabled` lets a screen wait until it needs them. */
export const useLeaveBalances = (enabled = true) => {
  const q = useQuery({
    queryKey: queryKeys.leaveBalances(),
    queryFn: () => leavesApi.balances(),
    enabled,
  });
  return { balances: q.data, isLoadingBalances: q.isLoading, balancesError: q.error };
};
