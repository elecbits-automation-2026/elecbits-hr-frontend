import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';
import type { SubmitWorkUpdateVars } from '@typeDefs/hooks/Employee/Performance/performance.hook.type';

/** Send a day's work update (today's, or a missed day filled in late). */
export const useSubmitWorkUpdate = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: SubmitWorkUpdateVars) => performanceApi.submitUpdate(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myWorkUpdates() });
    },
  });
  return {
    submitWorkUpdate: m.mutate,
    isSubmittingWorkUpdate: m.isPending,
    submitWorkUpdateError: m.error,
  };
};
