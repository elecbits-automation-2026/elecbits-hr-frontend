import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as locationsApi from '@services/api/locations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

export const useRemoveLocation = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: locationsApi.remove,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.locations() }),
  });
  return {
    removeLocation: m.mutate,
    isRemovingLocation: m.isPending,
    removeLocationError: m.error,
    resetRemoveLocation: m.reset,
  };
};
