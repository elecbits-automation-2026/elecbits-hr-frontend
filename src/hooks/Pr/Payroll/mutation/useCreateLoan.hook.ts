import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { LoanDetail } from '@typeDefs/services/api/payroll.api.service.type';
import * as payrollApi from '@services/api/payroll.api.service';
import type { RunMutationOptions } from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Records a loan or salary advance. */
export const useCreateLoan = ({ onSuccess }: RunMutationOptions<LoanDetail> = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: payrollApi.createLoan,
    onSuccess: (loan) => {
      onSuccess?.(loan);
      void queryClient.invalidateQueries({ queryKey: queryKeys.payrollLoans() });
    },
  });
  return {
    createLoan: m.mutate,
    isCreatingLoan: m.isPending,
    createLoanError: m.error,
  };
};
