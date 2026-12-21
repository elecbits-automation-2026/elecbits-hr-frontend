import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's published payslips. */
export const useMyPayslips = () => {
  const q = useQuery({ queryKey: queryKeys.myPayslips(), queryFn: payrollApi.myPayslips });
  return { payslips: q.data, isLoadingPayslips: q.isLoading, payslipsError: q.error };
};
