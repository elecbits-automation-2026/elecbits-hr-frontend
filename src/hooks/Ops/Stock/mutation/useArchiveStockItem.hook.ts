import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Archive or restore a stock item; the answer is the new overview. */
export const useArchiveStockItem = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      opsApi.updateStockItem(id, { active }),
    onSuccess: (o) => queryClient.setQueryData(queryKeys.opsStock(), o),
  });
  return { setStockItemActive: m.mutate };
};
