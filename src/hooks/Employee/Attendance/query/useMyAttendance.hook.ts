import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';

/** My attendance for one month (`YYYY-MM`). */
export const useMyAttendance = (month: string) => {
  const q = useQuery({
    queryKey: queryKeys.myAttendance(month),
    queryFn: () => attendanceApi.me(month),
  });
  return { attendance: q.data, isLoadingAttendance: q.isLoading, attendanceError: q.error };
};
