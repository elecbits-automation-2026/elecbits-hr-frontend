import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as quarterReportsApi from '@services/api/quarterReports.api.service';

/** Set a report's final score with a reason; the computed score stays as it was. */
export const useAdjustQuarterScore = (reportId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ score, reason }: { score: number; reason: string }) =>
      quarterReportsApi.adjust(reportId, score, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.quarterView() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myQuarterReports() });
    },
  });
  return {
    adjustQuarterScore: m.mutate,
    isAdjustingQuarterScore: m.isPending,
    adjustQuarterScoreError: m.error,
  };
};
