import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';

/** My team's attendance for one month (`YYYY-MM`). */
export const useTeamAttendance = (month: string) => {
  const q = useQuery({
    queryKey: queryKeys.teamAttendance(month),
    queryFn: () => attendanceApi.team(month),
  });
  return {
    teamAttendance: q.data,
    isLoadingTeamAttendance: q.isLoading,
    teamAttendanceError: q.error,
  };
};
