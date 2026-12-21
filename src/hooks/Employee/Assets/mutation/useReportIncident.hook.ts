import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { AssetIncidentKind } from '@typeDefs/services/api/ops.api.service.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as opsApi from '@services/api/ops.api.service';

/** Report damage, loss or theft of something I hold. */
export const useReportIncident = (assetId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: { kind: AssetIncidentKind; description: string }) =>
      opsApi.reportMyIncident(assetId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.myAssets() }),
  });
  return {
    reportIncident: m.mutate,
    isReportingIncident: m.isPending,
    reportIncidentError: m.error,
    incidentReported: m.isSuccess,
  };
};
