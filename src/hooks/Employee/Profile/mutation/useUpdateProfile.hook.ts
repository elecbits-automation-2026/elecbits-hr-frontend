import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Saves the caller's self-serve profile fields and puts the fresh profile in the cache. */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: meApi.update,
    onSuccess: (fresh) => {
      queryClient.setQueryData(queryKeys.me(), fresh);
    },
  });
  return {
    updateProfile: m.mutate,
    isUpdatingProfile: m.isPending,
    updateProfileError: m.error,
  };
};
