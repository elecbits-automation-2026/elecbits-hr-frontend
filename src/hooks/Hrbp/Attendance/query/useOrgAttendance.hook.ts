import { useQuery } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Org-wide month summaries, filtered by location and department ('' = all). */
export const useOrgAttendance = (month: string, zoneFilter: string, deptFilter: string) => {
  const q = useQuery({
    queryKey: queryKeys.orgAttendance(month, zoneFilter, deptFilter),
    queryFn: () => attendanceApi.org(month, zoneFilter || undefined, deptFilter || undefined),
  });
  return {
    orgAttendance: q.data,
    isLoadingOrgAttendance: q.isLoading,
    orgAttendanceError: q.error,
  };
};
