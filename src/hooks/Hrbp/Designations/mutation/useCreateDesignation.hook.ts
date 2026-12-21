import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as designationsApi from '@services/api/designations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** A designation change shows on every holder, so the roster refreshes too. */
export const useCreateDesignation = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: designationsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.designations() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employees() });
    },
  });
  return {
    createDesignation: m.mutate,
    isCreatingDesignation: m.isPending,
    createDesignationError: m.error,
    resetCreateDesignation: m.reset,
  };
};
