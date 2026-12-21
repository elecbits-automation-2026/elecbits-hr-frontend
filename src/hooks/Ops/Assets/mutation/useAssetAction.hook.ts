import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import type { AssetActionVars } from '@typeDefs/hooks/Ops/Assets/useAssetAction.hook.type';

/** Issue, take back, hand over, move, change status or report an incident on one asset. */
export const useAssetAction = (assetId: string, options: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: async ({ mode, v }: AssetActionVars) => {
      const note = v.note.trim() || undefined;
      switch (mode) {
        case 'issue':
          return opsApi.issue(assetId, {
            employeeId: v.employeeId,
            zoneId: v.zoneId || undefined,
            dueOn: v.dueOn || undefined,
            note,
          });
        case 'return':
          return opsApi.takeBack(assetId, {
            condition: v.condition,
            toStatus: (v.toStatus || undefined) as 'idle' | undefined,
            note,
          });
        case 'transfer':
          return opsApi.transfer(assetId, {
            employeeId: v.employeeId,
            zoneId: v.zoneId || undefined,
            dueOn: v.dueOn || undefined,
            note,
          });
        case 'move':
          return opsApi.move(assetId, { zoneId: v.zoneId, note });
        case 'status':
          return opsApi.setStatus(assetId, {
            status: v.status as 'idle',
            giftedTo: v.giftedTo || undefined,
            note,
          });
        case 'incident':
          return opsApi.reportIncident(assetId, { kind: v.kind, description: v.note });
        default:
          return undefined;
      }
    },
    onSuccess: () => {
      options.onSuccess?.();
      queryClient.invalidateQueries({ queryKey: queryKeys.opsAsset(assetId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.opsAssets() });
      queryClient.invalidateQueries({ queryKey: queryKeys.opsIncidents() });
    },
  });
  return {
    runAssetAction: m.mutate,
    isRunningAssetAction: m.isPending,
    assetActionError: m.error,
    resetAssetAction: m.reset,
  };
};
