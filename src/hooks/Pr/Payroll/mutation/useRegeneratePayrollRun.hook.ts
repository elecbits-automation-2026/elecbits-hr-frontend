import { useMutation } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { useInvalidatePayrollRuns } from '@hooks/Pr/Payroll/mutation/useInvalidatePayrollRuns.hook';
import type { GenerateRunOptions } from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';

/** Rebuilds a draft run's payslips from salary + attendance. */
export const useRegeneratePayrollRun = ({ onSuccess }: GenerateRunOptions = {}) => {
  const invalidate = useInvalidatePayrollRuns();
  const m = useMutation({
    mutationFn: payrollApi.regenerate,
    onSuccess: (result) => {
      invalidate();
      onSuccess?.(result);
    },
  });
  return {
    regenerateRun: m.mutate,
    isRegeneratingRun: m.isPending,
    regenerateRunError: m.error,
  };
};
