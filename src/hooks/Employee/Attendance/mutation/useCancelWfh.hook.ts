import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';

/** Cancel one of my pending remote-work requests. */
export const useCancelWfh = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: attendanceApi.cancelWfh,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myWfh() }),
  });
  return { cancelWfh: m.mutate, isCancellingWfh: m.isPending };
};
