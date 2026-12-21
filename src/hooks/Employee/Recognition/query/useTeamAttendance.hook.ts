import { useQuery } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The team's classified days for one month (`YYYY-MM`). */
export const useTeamAttendance = (month: string, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.teamAttendance(month),
    queryFn: () => attendanceApi.team(month),
    enabled,
  });
  return { teamAttendance: q.data };
};
