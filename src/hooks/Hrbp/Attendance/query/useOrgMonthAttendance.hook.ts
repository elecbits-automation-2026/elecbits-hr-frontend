import { useQuery } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The whole org's month (no filters), for the person sheet's calendar. */
export const useOrgMonthAttendance = (month: string) => {
  const q = useQuery({
    queryKey: queryKeys.orgAttendance(month, ''),
    queryFn: () => attendanceApi.org(month),
  });
  return { orgAttendance: q.data };
};
