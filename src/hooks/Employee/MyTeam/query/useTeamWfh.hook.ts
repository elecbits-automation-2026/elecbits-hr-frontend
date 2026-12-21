import { useQuery } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Remote-work requests from the caller's team. */
export const useTeamWfh = (enabled?: boolean) => {
  const q = useQuery({ queryKey: queryKeys.teamWfh(), queryFn: attendanceApi.teamWfh, enabled });
  return { teamWfh: q.data };
};
