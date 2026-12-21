import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as quarterReportsApi from '@services/api/quarterReports.api.service';

/** Close a quarter (early when `current`) and write its reports. */
export const useCloseQuarter = (name: string | null, current: boolean) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: () => quarterReportsApi.close(name!, current),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.quarterCycles() });
      queryClient.invalidateQueries({ queryKey: queryKeys.quarterView() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGoals() });
    },
  });
  return { closeQuarter: m.mutate, isClosingQuarter: m.isPending, closeQuarterError: m.error };
};
