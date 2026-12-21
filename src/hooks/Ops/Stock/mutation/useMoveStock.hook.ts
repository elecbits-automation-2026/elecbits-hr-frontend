import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { StockMoveInput } from '@typeDefs/services/api/ops.api.service.type';
import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Record one stock move; stores the new overview and reloads the ledger. */
export const useMoveStock = (options: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: StockMoveInput) => opsApi.moveStock(input),
    onSuccess: (o) => {
      options.onSuccess?.();
      queryClient.setQueryData(queryKeys.opsStock(), o);
      queryClient.invalidateQueries({ queryKey: queryKeys.opsStockLedger() });
    },
  });
  return { moveStock: m.mutate, isMovingStock: m.isPending, moveStockError: m.error };
};
