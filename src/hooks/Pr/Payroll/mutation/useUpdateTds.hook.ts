import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import type { UpdateTdsVars } from '@typeDefs/hooks/Pr/Payroll/payroll.hook.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Applies a revised monthly TDS or a CNPS % from the TDS sheet. */
export const useUpdateTds = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ employeeId, input }: UpdateTdsVars) => payrollApi.updateTds(employeeId, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.payrollTds() }),
  });
  return {
    updateTds: m.mutate,
    isUpdatingTds: m.isPending,
    updateTdsError: m.error,
  };
};
