import { useMutation } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { useInvalidateLoan } from '@hooks/Pr/Payroll/mutation/useInvalidateLoan.hook';
import type {
  RunMutationOptions,
  UpdateLoanVars,
} from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';

/** Re-prices an active loan (rate, months left). */
export const useUpdateLoan = (loanId: string, { onSuccess }: RunMutationOptions = {}) => {
  const refresh = useInvalidateLoan(loanId);
  const m = useMutation({
    mutationFn: (input: UpdateLoanVars) => payrollApi.updateLoan(loanId, input),
    onSuccess: (result) => {
      onSuccess?.(result);
      refresh();
    },
  });
  return { updateLoan: m.mutate, isUpdatingLoan: m.isPending, updateLoanError: m.error };
};
