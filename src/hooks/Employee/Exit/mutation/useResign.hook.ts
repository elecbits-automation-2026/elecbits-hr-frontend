import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as exitsApi from '@services/api/exits.api.service';

/** Hand in my resignation. */
export const useResign = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: exitsApi.resign,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myExit() });
      queryClient.invalidateQueries({ queryKey: queryKeys.me() });
    },
  });
  return { resign: m.mutate, isResigning: m.isPending, resignError: m.error };
};
