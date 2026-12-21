import { useQuery } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The team's classified days for one month (`YYYY-MM`); `null` skips the load. */
export const useTeamAttendance = (month: string | null) => {
  const q = useQuery({
    queryKey: queryKeys.teamAttendance(month),
    queryFn: () => attendanceApi.team(month!),
    enabled: month !== null,
  });
  return { teamAttendance: q.data };
};
