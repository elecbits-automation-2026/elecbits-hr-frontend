import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as designationsApi from '@services/api/designations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** A designation change shows on every holder, so the roster refreshes too. */
export const useRenameDesignation = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: designationsApi.rename,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.designations() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employees() });
    },
  });
  return {
    renameDesignation: m.mutate,
    isRenamingDesignation: m.isPending,
    renameDesignationError: m.error,
    resetRenameDesignation: m.reset,
  };
};
