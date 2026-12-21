import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as designationsApi from '@services/api/designations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** A designation change shows on every holder, so the roster refreshes too. */
export const useRemoveDesignation = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: designationsApi.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.designations() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employees() });
    },
  });
  return {
    removeDesignation: m.mutate,
    isRemovingDesignation: m.isPending,
    removeDesignationError: m.error,
    resetRemoveDesignation: m.reset,
  };
};
