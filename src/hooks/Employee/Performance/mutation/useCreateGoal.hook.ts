import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';
import type { CreateGoalInput } from '@typeDefs/services/api/performance.api.service.type';

/** Add a goal for a report (or for yourself when self-governed). */
export const useCreateGoal = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: CreateGoalInput) => performanceApi.createGoal(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teamGoals() });
      queryClient.invalidateQueries({ queryKey: queryKeys.myGoals() });
      queryClient.invalidateQueries({ queryKey: queryKeys.teamMemberGoals() });
    },
  });
  return { createGoal: m.mutate, isCreatingGoal: m.isPending, createGoalError: m.error };
};
