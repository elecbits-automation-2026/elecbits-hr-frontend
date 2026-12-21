import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as leavesApi from '@services/api/leaves.api.service';
import type { LeaveType } from '@typeDefs/services/api/leaves.api.service.type';

/** Who a leave of this type goes to: the backend's own routing rule. */
export const useLeaveApprovalRoute = (type: LeaveType) => {
  const q = useQuery({
    queryKey: queryKeys.leaveApprovalRoute(type),
    queryFn: () => leavesApi.approvalRoute(type),
    staleTime: 5 * 60_000,
  });
  return { approvalRoute: q.data };
};
