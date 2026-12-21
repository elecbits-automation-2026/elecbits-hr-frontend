import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import { SHEET_VIEWS } from '@constants/Common/reimbursementDesk.constants';
import * as reimbursementsApi from '@services/api/reimbursements.api.service';
import type { ReimbursementStatus } from '@typeDefs/services/api/reimbursements.api.service.type';

/** Claims waiting for this desk (PR or Admin) to decide. */
export const useDeskWaitingClaims = (role: 'pr' | 'admin', statuses: ReimbursementStatus[]) => {
  const q = useQuery({
    queryKey: queryKeys.reimbursementDesk('decide', role, statuses),
    queryFn: () => reimbursementsApi.queue({ statuses }),
  });
  return {
    waitingClaims: q.data,
    isLoadingWaitingClaims: q.isLoading,
    waitingClaimsError: q.error,
  };
};

/** One view of the reimbursement sheet (to pay, paid, closed), optionally for one month. */
export const useDeskSheetClaims = (view: string, month: string, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.reimbursementDesk('sheet', view, month),
    queryFn: () =>
      reimbursementsApi.queue({
        statuses: SHEET_VIEWS[view]!.statuses,
        month: month || undefined,
      }),
    enabled,
  });
  return { sheetClaims: q.data, isLoadingSheetClaims: q.isLoading, sheetClaimsError: q.error };
};

/** Approved claims still to pay, for the totals strip. */
export const useDeskToPayClaims = (month: string) => {
  const q = useQuery({
    queryKey: queryKeys.reimbursementDesk('sheet', 'toPay', month),
    queryFn: () => reimbursementsApi.queue({ statuses: ['approved'], month: month || undefined }),
  });
  return { toPayClaims: q.data };
};
