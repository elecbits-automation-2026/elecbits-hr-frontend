import { useQuery } from '@tanstack/react-query';

import * as reimbursementsApi from '@services/api/reimbursements.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's own reimbursement claims. */
export const useMyReimbursements = () => {
  const q = useQuery({
    queryKey: queryKeys.myReimbursements(),
    queryFn: reimbursementsApi.mine,
  });
  return { claims: q.data, isLoadingClaims: q.isLoading, claimsError: q.error };
};
