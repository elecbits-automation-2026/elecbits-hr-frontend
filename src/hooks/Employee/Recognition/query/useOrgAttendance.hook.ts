import { useQuery } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Everyone's classified days for one month (`YYYY-MM`), HR only. */
export const useOrgAttendance = (month: string, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.orgAttendance(month, ''),
    queryFn: () => attendanceApi.org(month),
    enabled,
  });
  return { orgAttendance: q.data };
};
