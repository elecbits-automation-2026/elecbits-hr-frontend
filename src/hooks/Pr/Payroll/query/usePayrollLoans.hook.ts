import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The loan / advance register. */
export const usePayrollLoans = () => {
  const q = useQuery({ queryKey: queryKeys.payrollLoans(), queryFn: payrollApi.loans });
  return { loans: q.data, isLoadingLoans: q.isLoading, loansError: q.error };
};
