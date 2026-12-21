import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';

/** My own leave requests. */
export const useMyLeaves = () => {
  const q = useQuery({ queryKey: queryKeys.myLeaves(), queryFn: leavesApi.listMine });
  return { myLeaves: q.data, isLoadingMyLeaves: q.isLoading, myLeavesError: q.error };
};
