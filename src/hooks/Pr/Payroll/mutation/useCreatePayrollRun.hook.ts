import { useMutation } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { useInvalidatePayrollRuns } from '@hooks/Pr/Payroll/mutation/useInvalidatePayrollRuns.hook';
import type { GenerateRunOptions } from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';

/** Generates the draft run for a month. */
export const useCreatePayrollRun = ({ onSuccess }: GenerateRunOptions = {}) => {
  const invalidate = useInvalidatePayrollRuns();
  const m = useMutation({
    mutationFn: payrollApi.createRun,
    onSuccess: (result) => {
      invalidate();
      onSuccess?.(result);
    },
  });
  return {
    createRun: m.mutate,
    isCreatingRun: m.isPending,
    createRunError: m.error,
  };
};
