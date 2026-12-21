import { useMutation } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { useInvalidatePayrollRuns } from '@hooks/Pr/Payroll/mutation/useInvalidatePayrollRuns.hook';

/** Marks a finalized run as paid. */
export const useMarkPayrollRunPaid = () => {
  const invalidate = useInvalidatePayrollRuns();
  const m = useMutation({ mutationFn: payrollApi.markPaid, onSuccess: invalidate });
  return {
    markRunPaid: m.mutate,
    isMarkingRunPaid: m.isPending,
    markRunPaidError: m.error,
  };
};
