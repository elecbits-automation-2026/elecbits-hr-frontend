import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One run with its payslips; off until a run is picked. */
export const usePayrollRun = (runId: string | null) => {
  const q = useQuery({
    queryKey: queryKeys.payrollRun(runId),
    queryFn: () => payrollApi.getRun(runId!),
    enabled: runId !== null,
  });
  return { runDetail: q.data };
};
