import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';

/** Remote-work requests from the people who report to me. */
export const useTeamWfh = () => {
  const q = useQuery({ queryKey: queryKeys.teamWfh(), queryFn: attendanceApi.teamWfh });
  return { teamWfh: q.data, isLoadingTeamWfh: q.isLoading, teamWfhError: q.error };
};
