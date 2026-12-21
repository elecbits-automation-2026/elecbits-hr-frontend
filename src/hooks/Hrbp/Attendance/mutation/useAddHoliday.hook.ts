import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

export const useAddHoliday = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: attendanceApi.addHoliday,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.holidays() });
      queryClient.invalidateQueries({ queryKey: queryKeys.orgAttendance() });
    },
  });
  return { addHoliday: m.mutate, isAddingHoliday: m.isPending, addHolidayError: m.error };
};
