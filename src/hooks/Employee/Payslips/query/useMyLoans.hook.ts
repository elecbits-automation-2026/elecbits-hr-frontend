import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's own loans and salary advances. */
export const useMyLoans = () => {
  const q = useQuery({ queryKey: queryKeys.myLoans(), queryFn: payrollApi.myLoans });
  return { loans: q.data };
};
