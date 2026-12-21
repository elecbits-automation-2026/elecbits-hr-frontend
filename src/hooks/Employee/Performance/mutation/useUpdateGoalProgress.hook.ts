import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';
import type { UpdateGoalProgressVars } from '@typeDefs/hooks/Employee/Performance/performance.hook.type';

/**
 * Save a goal's progress. onSettled returns the refetch, so a save resolves once the list is
 * fresh.
 */
export const useUpdateGoalProgress = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, value }: UpdateGoalProgressVars) => performanceApi.updateProgress(id, value),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.myGoals() }),
  });
  return { updateGoalProgressAsync: m.mutateAsync, updateGoalProgressError: m.error };
};
