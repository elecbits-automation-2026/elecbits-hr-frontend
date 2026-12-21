import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as jobsApi from '@services/api/jobs.api.service';

/** Runs one background job now; the job list refetches either way. */
export const useRunJob = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: jobsApi.runNow,
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.adminJobs() }),
  });
  return {
    runJob: m.mutate,
    isRunningJob: m.isPending,
    runningJobName: m.variables,
    runJobError: m.error,
  };
};
