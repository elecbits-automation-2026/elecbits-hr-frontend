import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One loan's repayments and schedule; fetched only while its row is open. */
export const usePayrollLoan = (loanId: string, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.payrollLoan(loanId),
    queryFn: () => payrollApi.loan(loanId),
    enabled,
  });
  return { loanDetail: q.data, loanDetailError: q.error };
};
