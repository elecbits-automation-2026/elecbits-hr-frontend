import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One of the caller's loans with its schedule; `null` loads nothing. */
export const useMyLoan = (loanId: string | null) => {
  const q = useQuery({
    queryKey: queryKeys.myLoan(loanId),
    queryFn: () => payrollApi.myLoan(loanId!),
    enabled: loanId !== null,
  });
  return { loan: q.data };
};
