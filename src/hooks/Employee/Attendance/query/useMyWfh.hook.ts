import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';

/** My remote-work requests. */
export const useMyWfh = () => {
  const q = useQuery({ queryKey: queryKeys.myWfh(), queryFn: attendanceApi.myWfh });
  return { myWfh: q.data, isLoadingMyWfh: q.isLoading, myWfhError: q.error };
};
