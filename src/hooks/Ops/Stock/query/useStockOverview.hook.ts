import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Stock items, zones and the level of each item per zone. */
export const useStockOverview = () => {
  const q = useQuery({ queryKey: queryKeys.opsStock(), queryFn: opsApi.stock });
  return { stockOverview: q.data, stockError: q.error };
};
