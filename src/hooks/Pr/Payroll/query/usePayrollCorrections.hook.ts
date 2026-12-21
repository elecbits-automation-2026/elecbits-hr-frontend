import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every correction to a published payslip. */
export const usePayrollCorrections = () => {
  const q = useQuery({
    queryKey: queryKeys.payrollCorrections(),
    queryFn: payrollApi.corrections,
  });
  return { corrections: q.data };
};
