import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every stock move, or one item's when `itemFilter` is set. */
export const useStockLedger = (itemFilter: string) => {
  const q = useQuery({
    queryKey: queryKeys.opsStockLedger(itemFilter),
    queryFn: () => opsApi.stockMovements(itemFilter ? { itemId: itemFilter } : {}),
  });
  return { stockMoves: q.data };
};
