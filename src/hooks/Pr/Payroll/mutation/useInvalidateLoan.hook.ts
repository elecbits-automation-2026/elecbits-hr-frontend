import { useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Refreshes the register and one loan's detail. */
export const useInvalidateLoan = (loanId: string) => {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.payrollLoans() });
    void queryClient.invalidateQueries({ queryKey: queryKeys.payrollLoan(loanId) });
  };
};
