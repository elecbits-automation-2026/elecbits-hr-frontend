import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Add a stock item; the answer is the new overview. */
export const useCreateStockItem = (options: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: Parameters<typeof opsApi.createStockItem>[0]) =>
      opsApi.createStockItem(input),
    onSuccess: (o) => {
      options.onSuccess?.();
      queryClient.setQueryData(queryKeys.opsStock(), o);
    },
  });
  return {
    createStockItem: m.mutate,
    isCreatingStockItem: m.isPending,
    createStockItemError: m.error,
  };
};
