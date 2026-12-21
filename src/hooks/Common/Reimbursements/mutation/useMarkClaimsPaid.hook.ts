import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as reimbursementsApi from '@services/api/reimbursements.api.service';
import type { MarkClaimsPaidVars } from '@typeDefs/hooks/Common/Reimbursements/useMarkClaimsPaid.hook.type';

/** Mark ticked claims paid with the date and bank reference; refreshes the whole desk. */
export const useMarkClaimsPaid = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (vars: MarkClaimsPaidVars) => reimbursementsApi.markPaid(vars),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.reimbursementDesk() });
    },
  });
  return {
    markClaimsPaid: m.mutate,
    isMarkingClaimsPaid: m.isPending,
    markClaimsPaidError: m.error,
    markedPaid: m.data,
  };
};
