import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Cancels a pending payslip correction. */
export const useCancelPayslipCorrection = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: payrollApi.cancelCorrection,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.payrollCorrections() });
      queryClient.invalidateQueries({ queryKey: queryKeys.payrollRun() });
      queryClient.invalidateQueries({ queryKey: queryKeys.payrollRuns() });
    },
  });
  return {
    cancelCorrection: m.mutate,
    isCancellingCorrection: m.isPending,
    cancelCorrectionError: m.error,
  };
};
