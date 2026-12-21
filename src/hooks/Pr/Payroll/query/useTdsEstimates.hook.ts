import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The TDS sheet: one row per person on payroll (so also "who has a CTC"). */
export const useTdsEstimates = () => {
  const q = useQuery({
    queryKey: queryKeys.payrollTds(),
    queryFn: payrollApi.tdsEstimates,
  });
  return {
    tdsEstimates: q.data,
    isLoadingTdsEstimates: q.isLoading,
    tdsEstimatesError: q.error,
  };
};
