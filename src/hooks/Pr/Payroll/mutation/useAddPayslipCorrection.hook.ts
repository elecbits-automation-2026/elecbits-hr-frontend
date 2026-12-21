import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import type { RunMutationOptions } from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Adds a correction to a published payslip (rides on the next one). */
export const useAddPayslipCorrection = (
  payslipId: string,
  { onSuccess }: RunMutationOptions = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: { amount: number; reason: string }) =>
      payrollApi.addCorrection(payslipId, input),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payrollCorrections() });
      queryClient.invalidateQueries({ queryKey: queryKeys.payrollRun() });
      queryClient.invalidateQueries({ queryKey: queryKeys.payrollRuns() });
      onSuccess?.(result);
    },
  });
  return {
    addCorrection: m.mutate,
    isAddingCorrection: m.isPending,
    addCorrectionError: m.error,
  };
};
