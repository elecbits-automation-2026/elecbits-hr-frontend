import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** Delete one of a report's goals; refreshes that person's goals and the team sheet. */
export const useDeleteGoal = (goalId: string, personId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: () => performanceApi.deleteGoal(goalId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teamMemberGoals(personId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.teamGoals() });
    },
  });
  return { deleteGoal: m.mutate, isDeletingGoal: m.isPending, deleteGoalError: m.error };
};
