import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as locationsApi from '@services/api/locations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

export const useCreateLocation = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: locationsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.locations() });
    },
  });
  return {
    createLocation: m.mutate,
    isCreatingLocation: m.isPending,
    createLocationError: m.error,
    resetCreateLocation: m.reset,
  };
};
