import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { PayrollRun, Payslip } from '@typeDefs/services/api/payroll.api.service.type';
import * as payrollApi from '@services/api/payroll.api.service';
import type { UpdatePayslipVars } from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Saves one edited cell of a draft payslip. */
export const useUpdatePayslip = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ runId, payslipId, input }: UpdatePayslipVars) =>
      payrollApi.updatePayslip(runId, payslipId, input),
    onSuccess: (fresh, variables) => {
      // The PATCH response already carries the recomputed amounts, write it
      // into the cache so LOP amount / net update immediately, instead of
      // waiting for a full run refetch. Keyed by the run the PATCH was sent
      // for, not whatever is selected when the response lands (M12).
      queryClient.setQueryData<{ run: PayrollRun; payslips: Payslip[] }>(
        queryKeys.payrollRun(variables.runId),
        (old) =>
          old
            ? { ...old, payslips: old.payslips.map((s) => (s.id === fresh.id ? fresh : s)) }
            : old,
      );
      // The runs list shows the net total, refresh that in the background.
      queryClient.invalidateQueries({ queryKey: queryKeys.payrollRuns() });
    },
  });
  return {
    updatePayslip: m.mutate,
    isUpdatingPayslip: m.isPending,
    updatePayslipError: m.error,
  };
};
