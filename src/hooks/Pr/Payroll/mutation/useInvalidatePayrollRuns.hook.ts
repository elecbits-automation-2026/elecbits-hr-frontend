import { useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Refreshes the runs list and every run's detail after a run-level change. */
export const useInvalidatePayrollRuns = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.payrollRuns() });
    queryClient.invalidateQueries({ queryKey: queryKeys.payrollRun() });
  };
};
