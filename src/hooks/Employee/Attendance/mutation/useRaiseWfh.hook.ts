import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';

/** Ask for remote work over a date range. */
export const useRaiseWfh = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: attendanceApi.raiseWfh,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myWfh() });
    },
  });
  return { raiseWfh: m.mutate, isRaisingWfh: m.isPending, raiseWfhError: m.error };
};
