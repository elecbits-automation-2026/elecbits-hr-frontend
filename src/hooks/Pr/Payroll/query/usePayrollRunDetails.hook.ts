import { useQueries } from '@tanstack/react-query';

import type { PayrollRun } from '@typeDefs/services/api/payroll.api.service.type';
import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The payslips of several runs at once, sharing the run-detail cache. */
export const usePayrollRunDetails = (runs: PayrollRun[]) => {
  const details = useQueries({
    queries: runs.map((r) => ({
      queryKey: queryKeys.payrollRun(r.id),
      queryFn: () => payrollApi.getRun(r.id),
      staleTime: 5 * 60_000,
    })),
  });
  return {
    runDetails: details.map((d) => d.data),
    isLoadingRunDetails: details.some((d) => d.isLoading),
  };
};
