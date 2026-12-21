import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as locationsApi from '@services/api/locations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Editing a location changes its people's workday, so the roster refreshes too. */
export const useUpdateLocation = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: locationsApi.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.locations() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employees() });
    },
  });
  return {
    updateLocation: m.mutate,
    isUpdatingLocation: m.isPending,
    updateLocationError: m.error,
    resetUpdateLocation: m.reset,
  };
};
