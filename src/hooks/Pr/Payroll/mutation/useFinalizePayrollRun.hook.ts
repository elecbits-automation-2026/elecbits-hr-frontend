import { useMutation } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { useInvalidatePayrollRuns } from '@hooks/Pr/Payroll/mutation/useInvalidatePayrollRuns.hook';
import type { RunMutationOptions } from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';

/** Locks a draft run and publishes its payslips. */
export const useFinalizePayrollRun = ({ onSettled }: RunMutationOptions = {}) => {
  const invalidate = useInvalidatePayrollRuns();
  const m = useMutation({
    mutationFn: payrollApi.finalize,
    onSettled: () => onSettled?.(),
    onSuccess: invalidate,
  });
  return {
    finalizeRun: m.mutate,
    isFinalizingRun: m.isPending,
    finalizeRunError: m.error,
  };
};
