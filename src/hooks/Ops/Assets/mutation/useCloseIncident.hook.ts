import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * Close an incident. Reloads the incident list and the register, and the open asset when
 * `assetId` is given (the drawer).
 */
export const useCloseIncident = (
  incidentId: string,
  assetId?: string,
  options: { onSuccess?: () => void } = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: { outcome: string; assetLost: boolean }) =>
      opsApi.closeIncident(incidentId, input),
    onSuccess: () => {
      options.onSuccess?.();
      if (assetId) queryClient.invalidateQueries({ queryKey: queryKeys.opsAsset(assetId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.opsAssets() });
      queryClient.invalidateQueries({ queryKey: queryKeys.opsIncidents() });
    },
  });
  return {
    closeIncident: m.mutate,
    isClosingIncident: m.isPending,
    closeIncidentError: m.error,
  };
};
