import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

export const useRemoveHoliday = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: attendanceApi.removeHoliday,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.holidays() });
      queryClient.invalidateQueries({ queryKey: queryKeys.orgAttendance() });
    },
  });
  return { removeHoliday: m.mutate, isRemovingHoliday: m.isPending };
};
