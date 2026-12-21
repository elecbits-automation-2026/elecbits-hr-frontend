import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';
import type { UpdateGoalInput } from '@typeDefs/services/api/performance.api.service.type';

/** Edit one of a report's goals; refreshes that person's goals and the team sheet. */
export const useUpdateGoal = (goalId: string, personId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: UpdateGoalInput) => performanceApi.updateGoal(goalId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teamMemberGoals(personId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.teamGoals() });
    },
  });
  return { updateGoal: m.mutate, isUpdatingGoal: m.isPending, updateGoalError: m.error };
};
