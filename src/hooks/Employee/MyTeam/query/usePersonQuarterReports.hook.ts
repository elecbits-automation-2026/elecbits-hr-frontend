import { useQuery } from '@tanstack/react-query';

import * as quarterReportsApi from '@services/api/quarterReports.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One person's closed quarter reports, newest first. */
export const usePersonQuarterReports = (employeeId: string) => {
  const q = useQuery({
    queryKey: queryKeys.personQuarterReports(employeeId),
    queryFn: () => quarterReportsApi.forPerson(employeeId),
  });
  return { quarterReports: q.data };
};
