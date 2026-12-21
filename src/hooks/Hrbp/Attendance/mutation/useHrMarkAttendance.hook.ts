import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** HR marks a missed day by hand (recorded as regularized). */
export const useHrMarkAttendance = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: attendanceApi.hrMark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orgAttendance() });
    },
  });
  return { hrMark: m.mutate, isMarking: m.isPending, hrMarkError: m.error };
};
