import { useMutation } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { useInvalidatePayrollRuns } from '@hooks/Pr/Payroll/mutation/useInvalidatePayrollRuns.hook';
import type { RunMutationOptions } from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';

/** Deletes a draft run. */
export const useDeletePayrollRun = ({ onSuccess, onSettled }: RunMutationOptions<void> = {}) => {
  const invalidate = useInvalidatePayrollRuns();
  const m = useMutation({
    mutationFn: payrollApi.deleteRun,
    onSettled: () => onSettled?.(),
    onSuccess: () => {
      invalidate();
      onSuccess?.();
    },
  });
  return {
    deleteRun: m.mutate,
    isDeletingRun: m.isPending,
    deleteRunError: m.error,
  };
};
