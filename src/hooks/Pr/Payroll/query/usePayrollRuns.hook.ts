import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every payroll run (month, status, payslip count, net total). */
export const usePayrollRuns = ({ enabled = true }: { enabled?: boolean } = {}) => {
  const q = useQuery({
    queryKey: queryKeys.payrollRuns(),
    queryFn: payrollApi.listRuns,
    enabled,
  });
  return { runs: q.data, isLoadingRuns: q.isLoading, runsError: q.error };
};
