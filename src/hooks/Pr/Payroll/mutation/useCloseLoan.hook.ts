import { useMutation } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { useInvalidateLoan } from '@hooks/Pr/Payroll/mutation/useInvalidateLoan.hook';

/** Closes a loan early (paid outside payroll). */
export const useCloseLoan = (loanId: string) => {
  const refresh = useInvalidateLoan(loanId);
  const m = useMutation({
    mutationFn: (note: string) => payrollApi.closeLoan(loanId, note),
    onSuccess: refresh,
  });
  return { closeLoan: m.mutate, isClosingLoan: m.isPending, closeLoanError: m.error };
};
