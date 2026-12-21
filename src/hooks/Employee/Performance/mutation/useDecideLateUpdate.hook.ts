import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';
import type { DecideLateUpdateVars } from '@typeDefs/hooks/Employee/Performance/performance.hook.type';

/** RM: approve or decline a late entry. */
export const useDecideLateUpdate = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, decision }: DecideLateUpdateVars) => performanceApi.decideLate(id, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.lateUpdates() });
      queryClient.invalidateQueries({ queryKey: queryKeys.teamWorkUpdates() });
    },
  });
  return {
    decideLateUpdate: m.mutate,
    isDecidingLateUpdate: m.isPending,
    decideLateUpdateError: m.error,
  };
};
