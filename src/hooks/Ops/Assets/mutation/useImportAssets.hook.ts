import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  ImportAssetRow,
  ImportAssetsResult,
} from '@typeDefs/services/api/ops.api.service.type';
import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Check (dry run) or import a list of asset rows; a real, clean import reloads the register. */
export const useImportAssets = (
  options: { onSuccess?: (report: ImportAssetsResult & { dryRun: boolean }) => void } = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: async ({ rows, dryRun }: { rows: ImportAssetRow[]; dryRun: boolean }) => ({
      ...(await opsApi.importAssets({ rows, dryRun })),
      dryRun,
    }),
    onSuccess: (r) => {
      options.onSuccess?.(r);
      if (!r.dryRun && r.ok) queryClient.invalidateQueries({ queryKey: queryKeys.opsAssets() });
    },
  });
  return {
    importAssets: m.mutate,
    isImportingAssets: m.isPending,
    importAssetsError: m.error,
    resetImportAssets: m.reset,
  };
};
