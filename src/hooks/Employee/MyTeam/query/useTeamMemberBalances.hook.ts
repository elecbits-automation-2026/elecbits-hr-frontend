import { useQuery } from '@tanstack/react-query';

import * as leavesApi from '@services/api/leaves.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One report's leave balances. */
export const useTeamMemberBalances = (employeeId: string) => {
  const q = useQuery({
    queryKey: queryKeys.teamMemberBalances(employeeId),
    queryFn: () => leavesApi.teamBalances(employeeId),
  });
  return { balances: q.data, isLoadingBalances: q.isLoading, balancesError: q.error };
};
