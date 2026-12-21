import { useQuery } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The whole org for the Compensation picker (invited joiners included). */
export const usePayrollPeople = () => {
  const q = useQuery({
    queryKey: queryKeys.payrollPeople(),
    queryFn: payrollApi.people,
  });
  return { people: q.data, isLoadingPeople: q.isLoading, peopleError: q.error };
};
