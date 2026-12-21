import { useQuery } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Remote-work requests still waiting for the RM. */
export const useWfhQueue = () => {
  const q = useQuery({ queryKey: queryKeys.wfhQueue(), queryFn: attendanceApi.wfhQueue });
  return { wfhQueue: q.data };
};
